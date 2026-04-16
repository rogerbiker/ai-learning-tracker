import { useState, useMemo } from 'react';
import { SUBJECTS } from '../constants/subjects';

function toMinutes(time, unit) {
  if (!time) return 0;
  return unit === 'hours' ? time * 60 : time;
}

function formatTime(totalMinutes) {
  if (totalMinutes === 0) return '0 分鐘';
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hours === 0) return `${mins} 分鐘`;
  if (mins === 0) return `${hours} 小時`;
  return `${hours} 小時 ${mins} 分`;
}

export default function QuarterlyReview({ records }) {
  const [selectedQuarter, setSelectedQuarter] = useState(() => {
    const today = new Date();
    const q = Math.floor(today.getMonth() / 3) + 1;
    return `${today.getFullYear()}-Q${q}`;
  });

  const quarterOptions = useMemo(() => {
    const opts = [];
    const d = new Date();
    let y = d.getFullYear();
    let q = Math.floor(d.getMonth() / 3) + 1;
    for (let i = 0; i < 4; i++) {
      opts.push(`${y}-Q${q}`);
      q--;
      if (q === 0) { q = 4; y--; }
    }
    return opts;
  }, []);

  const quarterRecords = useMemo(() => {
    const [yStr, qStr] = selectedQuarter.split('-');
    const year = parseInt(yStr);
    const quarter = parseInt(qStr.replace('Q', ''));
    const startMonth = (quarter - 1) * 3;
    const endMonth = startMonth + 2;
    return records.filter(r => {
      const d = new Date(r.dateCreated);
      return d.getFullYear() === year && d.getMonth() >= startMonth && d.getMonth() <= endMonth;
    });
  }, [records, selectedQuarter]);

  const [yStr, qStr] = selectedQuarter.split('-');
  const year = parseInt(yStr);
  const quarter = parseInt(qStr.replace('Q', ''));
  const monthLabels = [
    `${year}-${String((quarter - 1) * 3 + 1).padStart(2, '0')}`,
    `${year}-${String((quarter - 1) * 3 + 2).padStart(2, '0')}`,
    `${year}-${String((quarter - 1) * 3 + 3).padStart(2, '0')}`,
  ];

  const getRecordsForMonth = (label) => quarterRecords.filter(r => {
    const d = new Date(r.dateCreated);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === label;
  });

  const monthCounts = monthLabels.map(label => getRecordsForMonth(label).length);

  const quarterStats = useMemo(() => {
    const totalPracticeMinutes = quarterRecords.reduce((acc, r) => acc + toMinutes(r.practiceTime, r.practiceTimeUnit), 0);
    const totalOutputs = quarterRecords.filter(r => r.outputType && r.outputType !== '').length;
    
    // Subjects that went from understanding to application (level >= 2 with output)
    const appliedSubjects = new Set(
      quarterRecords.filter(r => r.understandingLevel >= 2 && r.outputType).map(r => r.subjectId)
    );

    // Representative works
    const representativeWorks = quarterRecords.filter(r => r.outputTitle).slice(0, 5);

    // Per-month practice time
    const monthlyPractice = monthLabels.map(label => {
      const recs = getRecordsForMonth(label);
      return recs.reduce((acc, r) => acc + toMinutes(r.practiceTime, r.practiceTimeUnit), 0);
    });

    return { totalPracticeMinutes, totalOutputs, appliedSubjects, representativeWorks, monthlyPractice };
  }, [quarterRecords]);

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <h1>每季回顧</h1>
        <select 
          value={selectedQuarter} 
          onChange={e => setSelectedQuarter(e.target.value)}
          style={{ width: 'auto', marginBottom: 0 }}
        >
          {quarterOptions.map(q => <option key={q} value={q}>{q}</option>)}
        </select>
      </div>

      {/* Stats Row */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>本季總計新增</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{quarterRecords.length}</p>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-success)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>⏱️ 本季累積練習</h3>
          <p style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0.5rem 0 0', color: 'var(--accent-success)' }}>{formatTime(quarterStats.totalPracticeMinutes)}</p>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>📄 本季產出總數</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0', color: 'var(--accent-primary)' }}>{quarterStats.totalOutputs}</p>
        </div>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>🚀 從理解進入應用</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{quarterStats.appliedSubjects.size} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 400 }}>個科目</span></p>
        </div>
      </div>

      {/* Monthly Breakdown */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        {monthLabels.map((lbl, i) => (
          <div key={lbl} className="card">
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{lbl}</h3>
            <p style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{monthCounts[i]} <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-secondary)' }}>筆</span></p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0' }}>⏱️ {formatTime(quarterStats.monthlyPractice[i])}</p>
          </div>
        ))}
      </div>

      {/* Representative Works */}
      {quarterStats.representativeWorks.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem' }}>📎 本季代表作品</h2>
          <div style={{ marginTop: '1rem' }}>
            {quarterStats.representativeWorks.map(r => {
              const subject = SUBJECTS.find(s => s.id === r.subjectId);
              return (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{r.outputTitle}</span>
                    <span className="badge neutral" style={{ marginLeft: '0.5rem' }}>{subject?.name}</span>
                    {r.outputDescription && <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{r.outputDescription}</p>}
                  </div>
                  {r.outputLink && (
                    <a href={r.outputLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>查看 →</a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Record Table */}
      <div className="card">
        <h2 style={{ fontSize: '1.1rem' }}>本季完整紀錄</h2>
        {quarterRecords.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>此季度尚無學習紀錄。</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>名詞 / 工具</th>
                  <th>科目</th>
                  <th>理解度</th>
                  <th>練習時間</th>
                  <th>作品</th>
                  <th>月份</th>
                </tr>
              </thead>
              <tbody>
                {quarterRecords.map(item => {
                  const subject = SUBJECTS.find(s => s.id === item.subjectId);
                  const d = new Date(item.dateCreated);
                  const monthLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                  const practiceLabel = item.practiceTime ? `${item.practiceTime} ${item.practiceTimeUnit === 'hours' ? '小時' : '分鐘'}` : '-';
                  
                  return (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 500 }}>{item.term}</td>
                      <td><span className="badge neutral">{subject?.name}</span></td>
                      <td>
                        <span className={`badge ${item.understandingLevel >= 2 ? 'success' : 'warning'}`}>
                          Lv. {item.understandingLevel}
                        </span>
                      </td>
                      <td>{practiceLabel}</td>
                      <td>
                        {item.outputTitle ? (
                          item.outputLink ? (
                            <a href={item.outputLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}>{item.outputTitle}</a>
                          ) : item.outputTitle
                        ) : '-'}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{monthLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
