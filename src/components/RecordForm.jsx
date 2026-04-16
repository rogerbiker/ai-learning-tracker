import { useState } from 'react';
import { SUBJECTS, UNDERSTANDING_LEVELS, LEARNING_SOURCES, OUTPUT_TYPES, PRACTICE_TIME_UNITS } from '../constants/subjects';

export default function RecordForm({ addRecord, onSuccess }) {
  const [formData, setFormData] = useState({
    subjectId: SUBJECTS[0].id,
    term: '',
    understandingLevel: '0',
    source: LEARNING_SOURCES[0],
    application: '',
    continueNextMonth: true,
    // Practice & Output fields
    practiceTime: '',
    practiceTimeUnit: 'minutes',
    outputType: '',
    outputTitle: '',
    outputLink: '',
    outputDescription: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.term.trim()) return;
    
    addRecord({
      ...formData,
      subjectId: parseInt(formData.subjectId),
      understandingLevel: parseInt(formData.understandingLevel),
      practiceTime: formData.practiceTime ? parseFloat(formData.practiceTime) : 0,
    });
    
    if(onSuccess) onSuccess();
  };

  return (
    <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
      <h2>新增學習與練習紀錄</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>記錄你學到的名詞、練習投入時間、以及產出的作品。</p>
      <form onSubmit={handleSubmit}>

        {/* --- 學習資訊區 --- */}
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--accent-primary)', marginBottom: '1rem' }}>📖 學習資訊</h3>

          <div className="form-group">
            <label>科目名稱</label>
            <select 
              value={formData.subjectId} 
              onChange={(e) => setFormData({...formData, subjectId: e.target.value})}
            >
              {SUBJECTS.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name} ({sub.defaultLevel})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>名詞 / 工具名稱</label>
            <input 
              type="text" 
              placeholder="例如：n8n, Google Stitch"
              value={formData.term}
              onChange={(e) => setFormData({...formData, term: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>主要學習來源</label>
            <select 
              value={formData.source} 
              onChange={(e) => setFormData({...formData, source: e.target.value})}
            >
              {LEARNING_SOURCES.map(src => (
                <option key={src} value={src}>{src}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>我的理解程度</label>
            <select 
              value={formData.understandingLevel} 
              onChange={(e) => setFormData({...formData, understandingLevel: e.target.value})}
            >
              {UNDERSTANDING_LEVELS.map(lvl => (
                <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>本月實際應用</label>
            <span className="help-text">用一句話寫出實際拿它做了什麼（選填）</span>
            <textarea 
              rows={2} 
              placeholder="例如：用 n8n 串接 RSS 與電子報"
              value={formData.application}
              onChange={(e) => setFormData({...formData, application: e.target.value})}
            />
          </div>
        </div>

        {/* --- 練習與產出區 --- */}
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--accent-success)', marginBottom: '1rem' }}>⏱️ 練習與產出</h3>

          <div className="form-group">
            <label>本次練習時間</label>
            <span className="help-text">這次投入了多少時間練習或實作（選填）</span>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <input 
                type="number" 
                min="0"
                step="0.5"
                placeholder="例如：30"
                value={formData.practiceTime}
                onChange={(e) => setFormData({...formData, practiceTime: e.target.value})}
                style={{ flex: 2 }}
              />
              <select 
                value={formData.practiceTimeUnit} 
                onChange={(e) => setFormData({...formData, practiceTimeUnit: e.target.value})}
                style={{ flex: 1 }}
              >
                {PRACTICE_TIME_UNITS.map(u => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>產出類型</label>
            <select 
              value={formData.outputType} 
              onChange={(e) => setFormData({...formData, outputType: e.target.value})}
            >
              {OUTPUT_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>作品名稱</label>
            <input 
              type="text" 
              placeholder="例如：AI 學習盤點表第一版"
              value={formData.outputTitle}
              onChange={(e) => setFormData({...formData, outputTitle: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>作品連結</label>
            <span className="help-text">可貼入檔案連結或外部網址，方便未來回顧（選填）</span>
            <input 
              type="url" 
              placeholder="https://..."
              value={formData.outputLink}
              onChange={(e) => setFormData({...formData, outputLink: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>練習 / 產出說明</label>
            <textarea 
              rows={2} 
              placeholder="例如：練習把 AI 學習科目整理成月追蹤表"
              value={formData.outputDescription}
              onChange={(e) => setFormData({...formData, outputDescription: e.target.value})}
            />
          </div>
        </div>

        {/* --- 追蹤設定 --- */}
        <div className="form-group">
          <label className="flex-row">
            <input 
              type="checkbox" 
              checked={formData.continueNextMonth}
              onChange={(e) => setFormData({...formData, continueNextMonth: e.target.checked})}
              style={{ width: 'auto', marginBottom: 0 }}
            />
            <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>下個月繼續追蹤此項目</span>
          </label>
        </div>

        <button type="submit" style={{ width: '100%', marginTop: '0.5rem', padding: '0.8rem' }}>
          儲存學習紀錄
        </button>
      </form>
    </div>
  );
}
