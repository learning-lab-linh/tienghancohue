export type OfficialIbtTutorialData = {
  sourceUrl: string;
  informationUrl: string;
  title: string;
};

// Public TOPIK II IBT experience operated by the National Institute for
// International Education. Keeping the questions on the official host makes
// the tutorial flow, media and UI identical to the source.
export const officialIbtTutorial: OfficialIbtTutorialData = {
  sourceUrl: "https://www.topik.go.kr/asset/vendor/tutorial/exam2/login.html",
  informationUrl: "https://www.topik.go.kr/TWSTDY/TWSTDY0210.do",
  title: "TOPIK II IBT 체험",
};
