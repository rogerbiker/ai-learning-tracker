export const SUBJECT_LEVELS = {
  MAIN: '主修',
  SUB: '次主修',
  OPTIONAL: '選修',
  OBSERVE: '觀察'
};

export const SUBJECTS = [
  { id: 1, name: 'AI 基本素養', defaultLevel: SUBJECT_LEVELS.MAIN },
  { id: 2, name: 'AI 名詞辨識與趨勢掃描', defaultLevel: SUBJECT_LEVELS.MAIN },
  { id: 3, name: 'AI 工具操作', defaultLevel: SUBJECT_LEVELS.SUB },
  { id: 4, name: 'Prompt 與對話設計', defaultLevel: SUBJECT_LEVELS.SUB },
  { id: 5, name: 'AI 工作流與自動化', defaultLevel: SUBJECT_LEVELS.MAIN },
  { id: 6, name: 'AI Agent 概念', defaultLevel: SUBJECT_LEVELS.OPTIONAL },
  { id: 7, name: 'AI 設計與產品原型', defaultLevel: SUBJECT_LEVELS.OPTIONAL },
  { id: 8, name: 'AI 判斷力、倫理與風險', defaultLevel: SUBJECT_LEVELS.SUB },
  { id: 9, name: 'AI 在教育與學習中的使用', defaultLevel: SUBJECT_LEVELS.OBSERVE },
  { id: 10, name: 'AI 與生活整合', defaultLevel: SUBJECT_LEVELS.MAIN }
];

export const UNDERSTANDING_LEVELS = [
  { value: '0', label: '0：完全陌生' },
  { value: '1', label: '1：聽過但講不清楚' },
  { value: '2', label: '2：能大致解釋' },
  { value: '3', label: '3：能實際應用或教別人' }
];

export const LEARNING_SOURCES = [
  'YouTube',
  '蘋果總裁班',
  '日常練用',
  '社群/媒體/文章',
  '其他'
];

export const OUTPUT_TYPES = [
  { value: '', label: '（未產出）' },
  { value: 'word', label: 'Word 文件' },
  { value: 'pdf', label: 'PDF 文件' },
  { value: 'note', label: '筆記' },
  { value: 'spreadsheet', label: '表格' },
  { value: 'presentation', label: '簡報' },
  { value: 'image', label: '圖像' },
  { value: 'webapp', label: '網頁 / App' },
  { value: 'other', label: '其他' }
];

export const PRACTICE_TIME_UNITS = [
  { value: 'minutes', label: '分鐘' },
  { value: 'hours', label: '小時' }
];
