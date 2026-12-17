'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase';
import { applyReadingAction, emptyProgress, readingBounds, type ReadingAction, type ReadingProgress, type Story } from '@/lib/stories/model';

export function useReadingProgress(story: Story) {
  const [progress, setProgress] = useState(emptyProgress);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [notice, setNotice] = useState('');
  const userRef = useRef<User | null>(null);
  const generation = useRef(0);
  const pending = useRef(false);
  const [retry, setRetry] = useState(0);
  const key = `topik:guest-reading:${story.id}`;
  useEffect(() => {
    let alive = true;
    const versionRef = generation;
    async function load(user: User | null) {
      const version = ++generation.current;
      userRef.current = user;
      setSignedIn(!!user); setReady(false); setProgress(emptyProgress()); setNotice('');
      try {
        let next = emptyProgress();
        if (user) {
          const response = await fetch(`/api/stories/${story.id}/progress`, { headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
          if (!response.ok) throw new Error('Không tải được tiến độ tài khoản. Bấm thử lại.');
          next = (await response.json()).progress;
        } else {
          try {
            const raw = localStorage.getItem(key);
            if (raw) {
              const value = JSON.parse(raw) as ReadingProgress;
              const bounds = readingBounds(story);
              next = { chapterId: bounds.chapterIds.includes(value.chapterId) ? value.chapterId : '', paragraphId: bounds.paragraphIds.includes(value.paragraphId) ? value.paragraphId : '', completedChapters: (value.completedChapters ?? []).filter(id => bounds.chapterIds.includes(id)), savedWordIds: (value.savedWordIds ?? []).filter(id => bounds.wordIds.includes(id)), quizAnswers: value.quizAnswers ?? {} };
            }
          } catch { /* Guest storage can be unavailable; reading still works in memory. */ }
        }
        if (alive && version === generation.current) { setProgress(next); setReady(true); }
      } catch (error) { if (alive && version === generation.current) setNotice(error instanceof Error ? error.message : 'Không tải được tiến độ.'); }
    }
    const auth = getFirebaseAuth();
    if (!auth) void load(null);
    const unsubscribe = auth ? onAuthStateChanged(auth, user => { void load(user); }) : undefined;
    return () => { alive = false; ++versionRef.current; unsubscribe?.(); };
  }, [story, key, retry]);
  const update = useCallback(async (action: ReadingAction) => {
    if (!ready || pending.current) return false;
    pending.current = true; setBusy(true); setNotice('');
    const version = generation.current;
    try {
      const user = userRef.current;
      let next: ReadingProgress;
      if (user) {
        const response = await fetch(`/api/stories/${story.id}/progress`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify(action) });
        if (!response.ok) throw new Error('Chưa lưu được. Kiểm tra kết nối rồi thử lại thao tác.');
        next = (await response.json()).progress;
      } else {
        next = applyReadingAction(progress, action, readingBounds(story));
        try { localStorage.setItem(key, JSON.stringify(next)); }
        catch { setNotice('Trình duyệt chặn lưu trữ. Tiến độ chỉ giữ khi trang còn mở.'); }
      }
      if (version !== generation.current) return false;
      setProgress(next); return true;
    } catch (error) { if (version === generation.current) setNotice(error instanceof Error ? error.message : 'Không lưu được tiến độ.'); return false; }
    finally { pending.current = false; setBusy(false); }
  }, [ready, progress, story, key]);
  return { progress, ready, busy, signedIn, notice, update, reload: () => setRetry(n => n + 1) };
}
