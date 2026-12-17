import { describe, expect, it } from 'vitest';
import { prepareSubtitles } from './subtitles';
describe('subtitle preparation', () => {
  it('parses timestamped cues, joins wrapped lines and keeps source references', () => {
    const result = prepareSubtitles('1\n00:00:01,000 --> 00:00:03,200\nXin chào\nmọi người.\n\n2\n00:00:03,500 --> 00:00:05,000\n<i>Chuyện bắt đầu.</i>');
    expect(result.format).toBe('srt');
    expect(result.cues[0]).toMatchObject({ startMs: 1000, endMs: 3200, text: 'Xin chào mọi người.' });
    expect(result.paragraphs[0].vi).toBe('Xin chào mọi người. Chuyện bắt đầu.');
    expect(result.paragraphs[0].sourceCueIds).toEqual([1, 2]);
    expect(result.paragraphs[0].ko).toBe('');
  });
  it('accepts plain transcript disguised as SRT without inventing timestamps', () => {
    const result = prepareSubtitles('[âm nhạc]\n\nXin chào tất cả\n\nmọi người.');
    expect(result.format).toBe('transcript');
    expect(result.paragraphs[0].vi).toBe('Xin chào tất cả mọi người.');
    expect(result.cues[0].startMs).toBeNull();
    expect(result.removedAnnotations).toBe(1);
  });
  it('does not silently accept malformed timestamps or empty input', () => {
    expect(() => prepareSubtitles('1\n00:bad --> 00:00:02,000\nXin chào')).toThrow();
    expect(() => prepareSubtitles('[âm nhạc]')).toThrow();
  });
});
