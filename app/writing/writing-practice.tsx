"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BarChart3, BookOpenCheck, CheckCircle2, Clock3, ExternalLink, FilePenLine, Info, Lightbulb, Printer, RotateCcw } from "lucide-react";
import { WritingAnswerSheet } from "./writing-answer-sheet";
import { countAnswerCells } from "./writing-answer-sheet-model";
import { WritingGradePanel } from "./writing-grade-panel";
import { writingPrompts } from "./writing-prompts";
import { toTracingCells } from "./writing-tracing-layout";

export function WritingPractice() {
  const [stage, setStage] = useState<"guide" | "practice">("guide");
  const [selectedId, setSelectedId] = useState(writingPrompts[0].examId);
  const [answer, setAnswer] = useState("");
  const [printMode, setPrintMode] = useState<"all" | "tracing">("all");
  const [preparingPrint, setPreparingPrint] = useState(false);
  const [printError, setPrintError] = useState("");
  const prompt = useMemo(
    () => writingPrompts.find((item) => item.examId === selectedId) ?? writingPrompts[0],
    [selectedId],
  );
  const count = countAnswerCells(answer);
  const tracingCells = toTracingCells(prompt.modelAnswer);
  const tracingRows = tracingCells.length / 25;
  const countState = count < 200 ? "under" : count <= 300 ? "ready" : "over";
  const countLabel = countState === "under" ? `Còn ${200 - count} ô để đạt tối thiểu` : countState === "ready" ? "Đúng phạm vi 200–300 ô" : `Vượt ${count - 300} ô`;

  const choosePrompt = (examId: string) => {
    setSelectedId(examId);
    setAnswer("");
  };

  const printSheets = async (mode: "all" | "tracing") => {
    setPreparingPrint(true);
    setPrintError("");
    try {
      const fonts = await document.fonts.load('400 23px "LDotted"', prompt.modelAnswer);
      if (!fonts.length) throw new Error("Tracing font unavailable");
      flushSync(() => setPrintMode(mode));
      window.print();
    } catch {
      setPrintError("Chưa tải được font nét chấm. Kiểm tra kết nối rồi bấm in lại.");
    } finally {
      setPreparingPrint(false);
    }
  };

  return (
    <section className="catalog-content writing-content">
      <header className="writing-intro" aria-labelledby="writing-library-title">
        <div>
          <p><FilePenLine aria-hidden="true" /> KHO ĐỀ CÂU 53</p>
          <h2 id="writing-library-title">Luyện mô tả dữ liệu như trong phòng thi</h2>
          <span>{stage === "guide" ? <>Học cách đọc đề, ghép công thức và <Link className="writing-grammar-link" href="/writing/plain-style">chia đuôi -ㄴ/는다</Link> trước khi luyện.</> : <>Chọn một kỳ thi rồi viết 200–300 ký tự bằng <Link className="writing-grammar-link" href="/writing/plain-style">văn phong 한다체</Link>.</>}</span>
        </div>
        <ul aria-label="Thông tin bài luyện">
          <li><b>{writingPrompts.length}</b><span>đề tổng hợp</span></li>
          <li><b>30</b><span>điểm</span></li>
          <li><b>200–300</b><span>ký tự</span></li>
        </ul>
      </header>

      <nav className="writing-stage-nav" aria-label="Tiến trình luyện viết">
        <span className={stage === "guide" ? "active" : "complete"}><b>1</b> Hướng dẫn</span>
        <i aria-hidden="true" />
        <span className={stage === "practice" ? "active" : ""}><b>2</b> Làm bài</span>
      </nav>

      {stage === "practice" && <nav className="writing-exam-tabs" aria-label="Chọn đề viết câu 53">
        {writingPrompts.map((item) => (
          <button
            aria-current={item.examId === selectedId ? "page" : undefined}
            className={item.examId === selectedId ? "active" : ""}
            key={item.examId}
            onClick={() => choosePrompt(item.examId)}
            type="button"
          >
            <small>{item.year}</small>
            <strong>Đề {item.examId}</strong>
          </button>
        ))}
      </nav>}

      {stage === "guide" && <section className="writing-formula-guide" aria-labelledby="writing-formula-title">
        <header>
          <div>
            <p><BookOpenCheck aria-hidden="true" /> CÔNG THỨC VIẾT CÂU 53</p>
            <h2 id="writing-formula-title">Ghép bài theo 3 khối, không học thuộc một bài mẫu</h2>
          </div>
          <a href="https://onthitopik.com/full-cong-thuc-viet-bieu-do-cau-53-topik-ii-%EC%93%B0%EA%B8%B0/" rel="noreferrer" target="_blank">
            Bài tham khảo <ExternalLink aria-hidden="true" />
          </a>
        </header>
        <section className="writing-variable-guide" aria-labelledby="writing-variable-title">
          <div className="writing-variable-heading">
            <small>BƯỚC 0 · KHOAN VIẾT VỘI</small>
            <h3 id="writing-variable-title">Khoanh và đặt tên dữ liệu trong đề</h3>
            <p>Đọc tiêu đề, chú thích và các ô bên cạnh biểu đồ. Gán nhãn trước thì chỉ việc thay đúng dữ liệu vào công thức.</p>
          </div>
          <dl className="writing-variable-list">
            <div><dt>N1</dt><dd><b>Cơ quan khảo sát</b><span>Ai thực hiện?</span></dd></div>
            <div><dt>N2</dt><dd><b>Đối tượng khảo sát</b><span>Khảo sát ai, bao nhiêu người?</span></dd></div>
            <div><dt>N3</dt><dd><b>Chủ đề khảo sát</b><span>Khảo sát điều gì?</span></dd></div>
            <div><dt>T1 · T2</dt><dd><b>Hai mốc thời gian</b><span>Năm đầu và năm cuối.</span></dd></div>
            <div><dt>A · B</dt><dd><b>Hai số liệu chính</b><span>Giá trị đầu và giá trị sau.</span></dd></div>
            <div><dt>C1 · C2</dt><dd><b>Nguyên nhân</b><span>Chỉ dùng nguyên nhân đề cho.</span></dd></div>
            <div><dt>F</dt><dd><b>Dự báo hoặc kết quả</b><span>Nếu đề không có thì bỏ.</span></dd></div>
          </dl>
          <div className="writing-variable-example">
            <p>Ví dụ đề 52</p>
            <ol>
              <li><span>N1</span><code>결혼문화연구소에서</code></li>
              <li><span>N2</span><code>20대 이상 성인 남녀 3,000명을 대상으로</code></li>
              <li><span>N3</span><code>‘아이를 꼭 낳아야 하는가’에 대해</code></li>
            </ol>
            <div><code>결혼문화연구소에서 20대 이상 성인 남녀 3,000명을 대상으로 ‘아이를 꼭 낳아야 하는가’에 대해 조사하였다.</code></div>
          </div>
          <ol className="writing-reading-order" aria-label="Thứ tự đọc đề">
            <li><b>1</b><span>Chốt N1–N3</span></li>
            <li><b>2</b><span>Tìm T1, T2 và A, B</span></li>
            <li><b>3</b><span>Chọn điểm so sánh nổi bật</span></li>
            <li><b>4</b><span>Gạch C1, C2 và F nếu có</span></li>
          </ol>
          <p className="writing-variable-warning"><Info aria-hidden="true" /><span><b>Không phải đề nào cũng có đủ nhãn.</b> Thiếu N1, N2, nguyên nhân hoặc dự báo thì bỏ phần đó; tuyệt đối không tự bịa.</span></p>
        </section>
        <div className="writing-formula-steps">
          <article>
            <span>01</span><small>MỞ BÀI</small>
            <h3>Giới thiệu khảo sát</h3>
            <code>N1에서 N2을/를 대상으로 N3에 대해 조사하였다.</code>
            <p>Nếu đề không cho cơ quan hoặc đối tượng thì bỏ phần đó, không tự thêm.</p>
          </article>
          <article>
            <span>02</span><small>THÂN BÀI</small>
            <h3>Mô tả và đối chiếu</h3>
            <code>N은/는 A에서 B로 증가한 반면, N2는 C로 감소하였다.</code>
            <p>Chọn công thức theo thứ hạng, tăng–giảm hoặc hai nhóm đối lập.</p>
          </article>
          <article>
            <span>03</span><small>KẾT BÀI</small>
            <h3>Nguyên nhân hoặc dự báo</h3>
            <code>이러한 변화의 원인으로 두 가지를 들 수 있다.</code>
            <p>Chỉ viết nguyên nhân, kết quả hay dự báo khi tư liệu đề đã cung cấp.</p>
          </article>
        </div>
        <div className="writing-formula-patterns">
          <details>
            <summary>Liệt kê thứ hạng</summary>
            <ul>
              <li><code>N이/가 …%(으)로 가장 높게 나타났다.</code><span>N cao nhất với …%.</span></li>
              <li><code>이어서 N이/가 …%(으)로 뒤를 이었다.</code><span>Tiếp theo là N với …%.</span></li>
              <li><code>마지막으로 N은/는 …%(으)로 가장 낮았다.</code><span>Cuối cùng N thấp nhất.</span></li>
            </ul>
          </details>
          <details>
            <summary>So sánh hai nhóm</summary>
            <ul>
              <li><code>N1의 경우 A가 …%로 가장 높았다.</code><span>Ở nhóm N1, A đứng đầu.</span></li>
              <li><code>반면에 N2의 경우에는 B가 …%로 나타났다.</code><span>Trái lại, ở nhóm N2 là B.</span></li>
            </ul>
          </details>
          <details>
            <summary>Thay đổi tăng–giảm</summary>
            <ul>
              <li><code>…년 A에서 …년 B로 증가하였다.</code><span>Tăng từ A lên B.</span></li>
              <li><code>…년 A에서 …년 B로 감소하였다.</code><span>Giảm từ A xuống B.</span></li>
              <li><code>A에 불과했지만 B에 이르렀다.</code><span>Chỉ ở mức A nhưng đã đạt B.</span></li>
            </ul>
          </details>
          <details>
            <summary>Nguyên nhân và dự báo</summary>
            <ul>
              <li><code>첫째, …기 때문이다. 둘째, …에도 원인이 있다.</code><span>Nêu lần lượt nguyên nhân.</span></li>
              <li><code>…년에는 …에 이를 것으로 예상된다.</code><span>Dự kiến sẽ đạt mức … vào năm …</span></li>
            </ul>
          </details>
        </div>
        <footer className="writing-guide-action">
          <div><b>Đã hiểu cách xác định dữ liệu?</b><span>Chọn một đề thật và áp dụng ngay trên giấy ô.</span></div>
          <button onClick={() => setStage("practice")} type="button">Bắt đầu luyện viết <ArrowRight aria-hidden="true" /></button>
        </footer>
      </section>}

      {stage === "practice" && <>
      <div className="writing-practice-toolbar">
        <button onClick={() => setStage("guide")} type="button"><ArrowLeft aria-hidden="true" /> Xem lại hướng dẫn</button>
        <span>Đề {prompt.examId} · {prompt.year}</span>
      </div>
      <div className="writing-workspace" data-print-mode={printMode}>
        <article className="writing-prompt-panel">
          <header>
            <div>
              <p><BarChart3 aria-hidden="true" /> {prompt.materialType} · 제{prompt.examId}회</p>
              <h2>{prompt.title}</h2>
              <span>{prompt.summary}</span>
            </div>
            <div className="writing-source-row">
              <a href={prompt.sourceUrl} rel="noreferrer" target="_blank">Nguồn <ExternalLink aria-hidden="true" /></a>
              <details className="writing-prompt-hint">
                <summary><Lightbulb aria-hidden="true" /> Hint</summary>
                <div>
                  <h3><b>1</b> Mở bài · Xác định khảo sát</h3>
                  <dl>
                    <div><dt>N1</dt><dd>{prompt.openingHint.n1 ?? <><b>Không có trong đề</b><span>→ bỏ “N1에서”</span></>}</dd></div>
                    <div><dt>N2</dt><dd>{prompt.openingHint.n2 ?? <><b>Không có trong đề</b><span>→ bỏ “N2을/를 대상으로”</span></>}</dd></div>
                    <div><dt>N3</dt><dd>{prompt.openingHint.n3}</dd></div>
                  </dl>
                  <p><span>Ghép lại</span><code>{prompt.openingHint.sentence}</code></p>
                  <section>
                    <h3><b>2</b> Thân bài · Lấy và so sánh số liệu</h3>
                    <div className="writing-hint-symbols">
                      <span><b>T1 · T2</b>Mốc đầu · mốc sau</span>
                      <span><b>A · B</b>Số liệu đầu · số liệu sau</span>
                      <span><b>G1 · G2</b>Hai nhóm cần đối chiếu</span>
                    </div>
                    <ol>{prompt.materials.map((material, index) => <li key={material}><b>D{index + 1}</b><span>{material}</span></li>)}</ol>
                    <div className="writing-hint-formulas">
                      <code>T1년에 A였던 N은 T2년에 B로 증가/감소하였다.</code>
                      <code>G1은 …인 반면, G2는 …으로 나타났다.</code>
                    </div>
                  </section>
                  <section>
                    <h3><b>3</b> Kết bài · Nguyên nhân hoặc dự báo</h3>
                    <div className="writing-hint-symbols">
                      <span><b>C1 · C2</b>Hai nguyên nhân đề cung cấp</span>
                      <span><b>F</b>Dự báo hoặc kết quả</span>
                    </div>
                    <div className="writing-hint-formulas">
                      <code>이러한 변화의 원인은 C1과 C2 때문인 것으로 보인다.</code>
                      <code>앞으로 F에 이를 것으로 전망된다.</code>
                    </div>
                    <small>Chỉ dùng C1, C2 hoặc F khi chúng xuất hiện trong dữ liệu D1–D3 phía trên. Không có thì kết thúc sau phần so sánh.</small>
                  </section>
                </div>
              </details>
            </div>
          </header>

          {prompt.imagePath ? (
            <figure className="writing-prompt-image">
              <img alt={`Câu 53 TOPIK II kỳ ${prompt.examId}: ${prompt.title}`} src={prompt.imagePath} />
            </figure>
          ) : (
            <div className="writing-reconstructed-note" role="note">
              <Info aria-hidden="true" />
              <p>
                <b>{prompt.sourceKind === "official" ? "Tư liệu được chép lại từ PDF công khai." : "Không có ảnh PDF công khai."}</b>
                <span>{prompt.sourceKind === "official" ? "Các số liệu dưới đây giữ nguyên nội dung đề và có liên kết nguồn để đối chiếu." : "Tư liệu dưới đây được dựng lại từ nội dung đã công bố; hãy dùng để luyện, không xem là bản chụp đề chính thức."}</span>
              </p>
            </div>
          )}

          <section className="writing-materials" aria-labelledby="writing-material-title">
            <h3 id="writing-material-title">Dữ liệu cần đưa vào bài</h3>
            <ol>{prompt.materials.map((material) => <li key={material}>{material}</li>)}</ol>
          </section>

          {prompt.analysis && <details className="writing-prompt-analysis" aria-labelledby={`writing-analysis-${prompt.examId}`}>
            <summary id={`writing-analysis-${prompt.examId}`}>
              <div>
                <small>ĐỌC DỮ LIỆU → CHỌN CÔNG THỨC → LẮP VÀO CÂU</small>
                <span className="writing-prompt-analysis-title" role="heading" aria-level={3}>Phân tích đề</span>
              </div>
              <span className="writing-prompt-analysis-toggle">
                <b>{prompt.analysis.steps.length} bước</b>
                <small className="is-closed">Nhấn để xem</small>
                <small className="is-open">Nhấn để ẩn</small>
                <i aria-hidden="true">⌄</i>
              </span>
            </summary>
            <ol>
              {prompt.analysis.steps.map((step, index) => (
                <li key={step.title}>
                  <header><b>{index + 1}</b><h4>{step.title}</h4></header>
                  <div><span>Công thức</span><code lang="ko">{step.formula}</code></div>
                  <div><span>Áp dụng</span><p lang="ko">{step.example}</p></div>
                  <p>{step.explanation}</p>
                </li>
              ))}
            </ol>
            {prompt.analysis.answerFrame && <section className="writing-prompt-answer-frame" aria-labelledby={`writing-answer-frame-${prompt.examId}`}>
              <h4 id={`writing-answer-frame-${prompt.examId}`}>Khung của đáp án mẫu</h4>
              <ol>{prompt.analysis.answerFrame.map((part, index) => <li key={part}><b>{index + 1}</b><code lang="ko">{part}</code></li>)}</ol>
            </section>}
            <footer>
              <h4>Công thức cần nhớ</h4>
              <ul>{prompt.analysis.formulas.map((formula, index) => <li key={formula}><b>{index + 1}</b><code lang="ko">{formula}</code></li>)}</ul>
            </footer>
          </details>}

          <details className={`writing-model-answer is-${prompt.answerKind}`}>
            <summary>
              <span><BookOpenCheck aria-hidden="true" /> Xem đáp án mẫu</span>
              <small>
                {prompt.answerKind === "official" ? <CheckCircle2 aria-hidden="true" /> : <Info aria-hidden="true" />}
                {prompt.answerKind === "official" ? "Đáp án chính thức" : "Bài tham khảo"}
              </small>
            </summary>
            <div>
              <p lang="ko">{prompt.modelAnswer}</p>
              <footer>
                <span>{prompt.answerCharacterCount ? `${prompt.answerCharacterCount} ký tự theo tài liệu gốc` : "Đối chiếu cách triển khai, không học thuộc nguyên bài"}</span>
                <a href={prompt.answerSourceUrl} rel="noreferrer" target="_blank">Xem nguồn đáp án <ExternalLink aria-hidden="true" /></a>
              </footer>
            </div>
          </details>
        </article>

        <aside className="writing-editor" aria-labelledby="writing-answer-title">
          <header>
            <div><p><Clock3 aria-hidden="true" /> GỢI Ý: 12 PHÚT</p><h2 id="writing-answer-title">Bài viết của bạn</h2></div>
            <div className="writing-editor-actions">
              <button className="writing-print-button" disabled={preparingPrint} onClick={() => printSheets("all")} type="button"><Printer aria-hidden="true" /> In giấy luyện</button>
              <button className="writing-print-button" disabled={preparingPrint} onClick={() => printSheets("tracing")} type="button"><Printer aria-hidden="true" /> In đáp án đồ theo</button>
              {(preparingPrint || printError) && <span className="writing-print-status" role="status">{preparingPrint ? "Đang chuẩn bị bản in…" : printError}</span>}
              <button disabled={!answer} onClick={() => setAnswer("")} type="button"><RotateCcw aria-hidden="true" /> Làm lại</button>
            </div>
          </header>
          <p className="writing-answer-label">Viết bằng tiếng Hàn, không ghi tiêu đề</p>
          <WritingAnswerSheet onChange={setAnswer} value={answer} />
          <div className={`writing-count is-${countState}`} id="writing-count-help" role="status">
            <span>{countLabel}</span><b>{count}<small> / 300</small></b>
          </div>
          <div className="writing-progress" aria-hidden="true"><i style={{ width: `${Math.min(100, (count / 300) * 100)}%` }} /></div>
          <WritingGradePanel answer={answer} characterCount={count} examId={prompt.examId} />
          <details className="writing-sheet-rules">
            <summary>Quy tắc viết trên giấy ô 원고지</summary>
            <ol>
              <li><b>Mỗi ô một ký tự</b><span>Một âm tiết Hàn hoặc một dấu câu chiếm một ô.</span></li>
              <li><b>Đầu đoạn chừa một ô</b><span>Bắt đầu bài và mỗi đoạn mới từ ô thứ hai.</span></li>
              <li><b>Khoảng cách cũng chiếm ô</b><span>Giữa hai từ để trống một ô; nếu hết dòng thì sang ngay ô đầu dòng sau.</span></li>
              <li><b>Số viết hai chữ số một ô</b><span>Ví dụ <code>2019</code> dùng hai ô: <code>20│19</code>.</span></li>
              <li><b>Dấu câu dùng một ô</b><span>Dấu chấm, phẩy, hỏi và cảm thán mỗi dấu một ô; <code>—</code> và <code>……</code> dùng hai ô.</span></li>
              <li><b>Sau ? và ! chừa một ô</b><span>Sau dấu chấm, phẩy hoặc hai chấm không bắt buộc chừa ô.</span></li>
              <li><b>Dấu câu ở cuối dòng</b><span>Nếu chữ đã nằm ở ô cuối, đặt dấu câu chung trong chính ô đó.</span></li>
            </ol>
            <p><b>Riêng câu 53:</b> viết 200–300 ký tự kể cả khoảng trắng, không ghi tiêu đề, không trình bày dạng gạch đầu dòng và thống nhất văn phong <code>-다</code>.</p>
            <a href="/writing">Xem hướng dẫn viết TOPIK <ExternalLink aria-hidden="true" /></a>
          </details>
          <section className="writing-checklist">
            <h3>Tự kiểm tra trước khi kết thúc</h3>
            <ul>
              <li><span aria-hidden="true">1</span>Dùng đủ số liệu, nguyên nhân và dự báo có trong đề.</li>
              <li><span aria-hidden="true">2</span>Không thêm ý kiến hoặc nguyên nhân không được cung cấp.</li>
              <li><span aria-hidden="true">3</span><Link className="writing-grammar-link" href="/writing/plain-style">Dùng thống nhất văn phong -ㄴ/는다.</Link></li>
            </ul>
          </section>
        </aside>
      <section className="writing-tracing-print" aria-labelledby="writing-tracing-title">
        <h2 id="writing-tracing-title">Luyện chữ theo đáp án · Câu 53 · Đề {prompt.examId}</h2>
        {prompt.imagePath ? (
          <img className="writing-tracing-prompt" src={prompt.imagePath} alt={`Đề câu 53 kỳ ${prompt.examId}: ${prompt.title}`} />
        ) : (
          <div className="writing-tracing-materials" lang="ko">
            <h3>{prompt.title}</h3>
            <ul>{prompt.materials.map(material => <li key={material}>{material}</li>)}</ul>
          </div>
        )}
        <p>{prompt.answerKind === "official" ? "Đáp án chính thức" : "Bài tham khảo"} · Đồ theo chữ nét chấm mỏng trong từng ô.</p>
        <p>원고지 · Chừa ô đầu đoạn · Hai chữ số một ô · Dấu câu cuối dòng nằm cùng ô với chữ.</p>
        <svg viewBox={`0 0 750 ${tracingRows * 30}`} role="img" aria-label={prompt.modelAnswer} lang="ko">
          {tracingCells.map((cell, index) => (
            <g key={index} transform={`translate(${(index % 25) * 30}, ${Math.floor(index / 25) * 30})`}>
              <rect x="0" y="0" width="30" height="30" fill="none" stroke="#9ca3af" strokeWidth="0.5" />
              <g fill="#777" stroke="none" fontWeight="400" fontFamily="LDotted, sans-serif">
                <text x={cell.punctuation ? 12 : 15} y="20" textAnchor="middle" fontSize={cell.punctuation || /^\d{2}$/.test(cell.text) ? 15 : 18}>{cell.text}</text>
                {cell.punctuation && <text x="22" y="22" textAnchor="middle" fontSize="10">{cell.punctuation}</text>}
              </g>
            </g>
          ))}
        </svg>
      </section>
      </div>
      </>}
    </section>
  );
}
