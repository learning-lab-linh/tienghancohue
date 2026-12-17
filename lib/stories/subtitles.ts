export type SubtitleCue = { id: number; startMs: number | null; endMs: number | null; text: string };
function milliseconds(value: string) {
  const match = /^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(value);
  if (!match) throw new Error(`Mốc thời gian không hợp lệ: ${value}`);
  return ((Number(match[1]) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1000 + Number(match[4]);
}
export function prepareSubtitles(raw: string) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const format = text.includes('-->') ? 'srt' : 'transcript';
  let removedAnnotations = 0;
  const clean = (value: string) => value.replace(/<[^>]*>/g, '').replace(/\[(?:âm nhạc|nhạc|vỗ tay|music|applause)\]/gi, () => { removedAnnotations++; return ''; }).replace(/\s+/g, ' ').trim();
  const cues: SubtitleCue[] = [];
  if (format === 'srt') {
    for (const block of text.split(/\n\s*\n/)) {
      const lines = block.split('\n').map(s => s.trim());
      if (/^\d+$/.test(lines[0])) lines.shift();
      const timing = lines.shift()?.match(/^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/);
      if (!timing) throw new Error('Khối SRT thiếu mốc thời gian hợp lệ.');
      const startMs = milliseconds(timing[1]), endMs = milliseconds(timing[2]);
      if (endMs < startMs) throw new Error('Thời gian kết thúc nằm trước thời gian bắt đầu.');
      const content = clean(lines.join(' '));
      if (content) cues.push({ id: cues.length + 1, startMs, endMs, text: content });
    }
  } else {
    for (const line of text.split('\n')) {
      const content = clean(line);
      if (content) cues.push({ id: cues.length + 1, startMs: null, endMs: null, text: content });
    }
  }
  if (!cues.length) throw new Error('Không có lời kể để chuẩn bị truyện.');
  const paragraphs: { id: string; vi: string; ko: string; sourceCueIds: number[] }[] = [];
  let group: SubtitleCue[] = [];
  function flush() {
    if (!group.length) return;
    paragraphs.push({ id: `p${String(paragraphs.length + 1).padStart(4, '0')}`, vi: group.map(c => c.text).join(' '), ko: '', sourceCueIds: group.map(c => c.id) });
    group = [];
  }
  for (const cue of cues) {
    group.push(cue);
    const length = group.reduce((n, c) => n + c.text.length + 1, 0);
    // Prefer sentence boundaries, cap rough ASR transcripts without punctuation.
    if (length >= 350 && /[.!?…][”"']?$/.test(cue.text) || length >= 800) flush();
  }
  flush();
  return { format, removedAnnotations, cues, paragraphs, warnings: [
    ...(format === 'transcript' ? ['File không có mốc thời gian; xử lý như bản chép lời.'] : []),
    'Đây là bản nháp. Cần biên tập ranh giới đoạn, tên riêng, lỗi nhận dạng và dịch Hàn trước khi xuất bản.',
  ] };
}
