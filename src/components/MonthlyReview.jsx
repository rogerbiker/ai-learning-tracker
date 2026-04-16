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

export default function MonthlyReview({ records }) {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });

  const monthRecords = useMemo(() => {
    return records.filter(r => {
      const d = new Date(r.dateCreated);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return monthStr === selectedMonth;
    });
  }, [records, selectedMonth]);

  const groupedBySubject = useMemo(() => {
    const grouped = {};
    SUBJECTS.forEach(s => grouped[s.id] = []);
    monthRecords.forEach(r => {
      if(grouped[r.subjectId]) {
        grouped[r.subjectId].push(r);
      }
    });
    return grouped;
  }, [monthRecords]);

  const monthStats = useMemo(() => {
    const totalPracticeMinutes = monthRecords.reduce((acc, r) => acc + toMinutes(r.practiceTime, r.practiceTimeUnit), 0);
    const outputCount = monthRecords.filter(r => r.outputType && r.outputType !== '').length;
    return { totalPracticeMinutes, outputCount };
  }, [monthRecords]);

  const monthOptions = useMemo(() => {
    const opts = [];
    const d = new Date();
    for (let i = 0; i < 12; i++) {
        const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        opts.push(val);
        d.setMonth(d.getMonth() - 1);
    }
    return opts;
  }, []);

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <h1>每月盤點</h1>
        <select 
          value={selectedMonth} 
          onChange={e => setSelectedMonth(e.target.value)}
          style={{ width: 'auto', marginBottom: 0 }}
        >
          {monthOptions.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Stats Row */}
      <div className="grid-cards" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>本月學習項目</h3>
          <p style={{ margin: '0.5rem 0 0', fontSize: '2rem', fontWeight: 'bold' }}>{monthRecords.length}</p>
        </div>
        <div className="card">
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>有進展的科目</h3>
          <p style={{ margin: '0.5rem 0 0', fontSize: '2rem', fontWeight: 'bold' }}>{Object.values(groupedBySubject).filter(a => a.length > 0).length}</p>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-success)' }}>
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>⏱️ 總練習時數</h3>
          <p style={{ margin: '0.5rem 0 0', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-success)' }}>{formatTime(monthStats.totalPracticeMinutes)}</p>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>📄 產出件數</h3>
          <p style={{ margin: '0.5rem 0 0', fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{monthStats.outputCount}</p>
        </div>
      </div>

      {/* Subject Groups */}
      {SUBJECTS.map(subject => {
        const items = groupedBySubject[subject.id];
        if (items.length === 0) return null;

        const subjectPractice = items.reduce((acc, r) => acc + toMinutes(r.practiceTime, r.practiceTimeUnit), 0);
        const subjectOutputs = items.filter(r => r.outputType && r.outputType !== '').length;

        return (
          <div key={subject.id} className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <div className="flex-row">
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{subject.name}</h2>
                <span className={`badge ${subject.defaultLevel === '主修' ? 'primary' : 'neutral'}`}>
                  {subject.defaultLevel}
                </span>
              </div>
              <div className="flex-row" style={{ gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {subjectPractice > 0 && <span>⏱️ {formatTime(subjectPractice)}</span>}
                {subjectOutputs > 0 && <span>📄 {subjectOutputs} 件</span>}
              </div>
            </div>
            
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>名詞 / 工具</th>
                    <th>理解度</th>
                    <th>練習時間</th>
                    <th>作品</th>
                    <th>繼續追蹤</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => {
                    const practiceLabel = item.practiceTime ? `${item.practiceTime} ${item.practiceTimeUnit === 'hours' ? '小時' : '分鐘'}` : '-';
                    return (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 500 }}>{item.term}</td>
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
                          ) : <span style={{color: 'var(--text-secondary)'}}>-</span>}
                        </td>
                        <td>{item.continueNextMonth ? '✅' : '❌'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
      
      {monthRecords.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>此月份尚無任何學習紀錄。</p>
        </div>
      )}
    </div>
  );
}
