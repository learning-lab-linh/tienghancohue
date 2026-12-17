import { buildTopikLevelForecasts } from "./topik-level-forecast";

export function TopikLevelForecastPanel({
  score,
  section,
}: {
  score: number;
  section: string;
}) {
  const currentSection = section === "듣기" ? "듣기" : "읽기";
  const forecasts = buildTopikLevelForecasts({
    currentScore: score,
    currentSection,
  });
  const estimatedTotal = forecasts[0]?.estimatedTotal ?? 0;

  return (
    <section className="topik-forecast" aria-labelledby="topik-forecast-title">
      <div className="topik-forecast-heading">
        <div>
          <span className="topik-forecast-kicker">DỰ BÁO CẤP ĐỘ</span>
          <h2 id="topik-forecast-title">Khả năng đạt TOPIK II</h2>
        </div>
        <p>
          Từ điểm {currentSection === "읽기" ? "Đọc" : "Nghe"} {score}/100
          <strong> Tổng ước tính {estimatedTotal}/300</strong>
        </p>
      </div>

      <div className="topik-forecast-list">
        {forecasts.map((forecast) => (
          <article className="topik-forecast-row" key={forecast.level}>
            <div className="topik-forecast-level">
              <span>TOPIK</span>
              <strong>{forecast.level}</strong>
              <small>Mốc {forecast.passScore}/300</small>
            </div>

            <div className="topik-forecast-detail">
              <div className="topik-forecast-readiness">
                <span>Mức sẵn sàng ước tính</span>
                <strong>{forecast.readinessPercent}%</strong>
              </div>
              <progress
                aria-label={`Mức sẵn sàng ước tính TOPIK ${forecast.level}: ${forecast.readinessPercent}%`}
                max={100}
                value={forecast.readinessPercent}
              />

              {forecast.achievable && forecast.remainingTargets ? (
                <div className="topik-forecast-targets">
                  <p>
                    Cần thêm <strong>{forecast.remainingCombined} điểm</strong> từ 2 phần còn lại
                  </p>
                  <div>
                    {forecast.remainingTargets.map((target) => (
                      <span key={target.key}>
                        {target.label} <b>{target.targetScore}/100</b>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="topik-forecast-unreachable">
                  Chưa thể đạt chỉ bằng 2 phần còn lại: cần {forecast.remainingCombined} điểm,
                  vượt mức tối đa 200 điểm còn <strong>{forecast.shortfallAfterMaximum} điểm</strong>.
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      <p className="topik-forecast-note">
        Giả định ba kỹ năng có mức điểm tương đương; đây là mức sẵn sàng tham khảo,
        không phải dự báo chính thức.
      </p>
    </section>
  );
}
