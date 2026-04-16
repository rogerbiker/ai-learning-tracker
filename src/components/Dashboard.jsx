import { useMemo } from 'react';
import { SUBJECTS, SUBJECT_LEVELS } from '../constants/subjects';

// Helper: convert any practice time to minutes for aggregation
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

export default function Dashboard({ records }) {
  const stats = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const isThisMonth = (dStr) => {
      const d = new Date(dStr);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    };

    const thisMonthRecords = records.filter(r => isThisMonth(r.dateCreated));
    
    const newTermsCount = thisMonthRecords.length;
    const activeSubjectsThisMonth = new Set(thisMonthRecords.map(r => r.subjectId)).size;
    
    const totalUnderstanding = records.reduce((acc, curr) => acc + curr.understandingLevel, 0);
    const avgUnderstanding = records.length ? (totalUnderstanding / records.length).toFixed(1) : 0;
    
    const mainSubjectIds = SUBJECTS.filter(s => s.defaultLevel === SUBJECT_LEVELS.MAIN).map(s => s.id);
    const mainRecords = records.filter(r => mainSubjectIds.includes(r.subjectId));
    const mainTermsCount = mainRecords.length;

    // Practice & Output stats
    const monthlyPracticeMinutes = thisMonthRecords.reduce((acc, r) => 
      acc + toMinutes(r.practiceTime, r.practiceTimeUnit), 0);
    
    const monthlyOutputCount = thisMonthRecords.filter(r => r.outputType && r.outputType !== '').length;

    // Most active subject for practice
    const subjectPractice = {};
    thisMonthRecords.forEach(r => {
      const mins = toMinutes(r.practiceTime, r.practiceTimeUnit);
      subjectPractice[r.subjectId] = (subjectPractice[r.subjectId] || 0) + mins;
    });
    let mostActiveSubjectId = null;
    let maxPractice = 0;
    Object.entries(subjectPractice).forEach(([id, mins]) => {
      if (mins > maxPractice) { maxPractice = mins; mostActiveSubjectId = parseInt(id); }
    });
    const mostActiveSubject = mostActiveSubjectId ? SUBJECTS.find(s => s.id === mostActiveSubjectId) : null;

    // Recent outputs with links
    const recentOutputs = thisMonthRecords.filter(r => r.outputTitle).slice(0, 5);

    // Trend (past 3 months)
    const trends = [0, 0, 0];
    records.forEach(r => {
      const d = new Date(r.dateCreated);
      let monthDiff = (currentYear - d.getFullYear()) * 12 + (currentMonth - d.getMonth());
      if (monthDiff === 0) trends[2]++;
      else if (monthDiff === 1) trends[1]++;
      else if (monthDiff === 2) trends[0]++;
    });

    // Output trend (past 3 months)
    const outputTrends = [0, 0, 0];
    records.forEach(r => {
      if (!r.outputType || r.outputType === '') return;
      const d = new Date(r.dateCreated);
      let monthDiff = (currentYear - d.getFullYear()) * 12 + (currentMonth - d.getMonth());
      if (monthDiff === 0) outputTrends[2]++;
      else if (monthDiff === 1) outputTrends[1]++;
      else if (monthDiff === 2) outputTrends[0]++;
    });

    return { 
      newTermsCount, activeSubjectsThisMonth, avgUnderstanding, mainTermsCount,
      monthlyPracticeMinutes, monthlyOutputCount, mostActiveSubject,
      recentOutputs, trends, outputTrends
    };
  }, [records]);

  return (
    <div>
      <h1>首頁儀表板</h1>
      
      {/* Row 1: Learning Stats */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>本月新增筆數</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{stats.newTermsCount}</p>
        </div>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>本月推進科目數</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{stats.activeSubjectsThisMonth} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>/ 10</span></p>
        </div>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>平均理解程度</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{stats.avgUnderstanding} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>/ 3.0</span></p>
        </div>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>主修科目累積紀錄</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0' }}>{stats.mainTermsCount}</p>
        </div>
      </div>

      {/* Row 2: Practice & Output Stats */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-success)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>⏱️ 本月練習總時數</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0', color: 'var(--accent-success)' }}>
            {formatTime(stats.monthlyPracticeMinutes)}
          </p>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>📄 本月產出件數</h3>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, margin: '0.5rem 0 0', color: 'var(--accent-primary)' }}>{stats.monthlyOutputCount}</p>
        </div>
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>🔥 本月最活躍科目</h3>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0.5rem 0 0' }}>
            {stats.mostActiveSubject ? stats.mostActiveSubject.name : '尚無資料'}
          </p>
        </div>
      </div>

      {/* Trends */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.1rem' }}>近三個月學習動能</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2rem', height: '120px', marginTop: '1.5rem', padding: '0 1rem' }}>
            {['前兩個月', '上個月', '本月'].map((label, i) => {
              const count = stats.trends[i];
              const maxCount = Math.max(...stats.trends, 5);
              const heightPct = (count / maxCount) * 100;
              return (
                <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1rem', color: i === 2 ? 'var(--accent-primary)' : 'var(--text-primary)', fontWeight: 600 }}>{count}</span>
                  <div style={{ width: '100%', maxWidth: '50px', height: `${heightPct}%`, minHeight: '4px', backgroundColor: i === 2 ? 'var(--accent-primary)' : 'var(--surface-hover)', borderRadius: '4px 4px 0 0', transition: 'height 0.3s ease' }}></div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem' }}>近三個月產出趨勢</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2rem', height: '120px', marginTop: '1.5rem', padding: '0 1rem' }}>
            {['前兩個月', '上個月', '本月'].map((label, i) => {
              const count = stats.outputTrends[i];
              const maxCount = Math.max(...stats.outputTrends, 5);
              const heightPct = (count / maxCount) * 100;
              return (
                <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1rem', color: i === 2 ? 'var(--accent-success)' : 'var(--text-primary)', fontWeight: 600 }}>{count}</span>
                  <div style={{ width: '100%', maxWidth: '50px', height: `${heightPct}%`, minHeight: '4px', backgroundColor: i === 2 ? 'var(--accent-success)' : 'var(--surface-hover)', borderRadius: '4px 4px 0 0', transition: 'height 0.3s ease' }}></div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Outputs */}
      {stats.recentOutputs.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem' }}>📎 本月最新作品</h2>
          <div style={{ marginTop: '1rem' }}>
            {stats.recentOutputs.map(r => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{r.outputTitle}</span>
                  {r.outputDescription && <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{r.outputDescription}</p>}
                </div>
                {r.outputLink && (
                  <a href={r.outputLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>查看作品 →</a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Records Table */}
      <div className="card">
        <h2 style={{ fontSize: '1.1rem' }}>最近新增紀錄</h2>
        {records.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>目前尚無紀錄，請點選左側「新增單筆紀錄」開始您的旅程！</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
               <thead>
                 <tr>
                   <th>名詞 / 工具</th>
                   <th>科目</th>
                   <th>理解度</th>
                   <th>練習時間</th>
                   <th>產出</th>
                   <th>日期</th>
                 </tr>
               </thead>
               <tbody>
                 {records.slice(0, 8).map(r => {
                   const subject = SUBJECTS.find(s => s.id === r.subjectId);
                   const practiceLabel = r.practiceTime ? `${r.practiceTime} ${r.practiceTimeUnit === 'hours' ? '小時' : '分鐘'}` : '-';
                   return (
                     <tr key={r.id}>
                       <td style={{ fontWeight: 500 }}>{r.term}</td>
                       <td><span className="badge neutral">{subject?.name}</span></td>
                       <td>
                         <span className={`badge ${r.understandingLevel >= 2 ? 'success' : 'warning'}`}>
                           Lv. {r.understandingLevel}
                         </span>
                       </td>
                       <td>{practiceLabel}</td>
                       <td>{r.outputTitle || '-'}</td>
                       <td style={{ color: 'var(--text-secondary)' }}>{new Date(r.dateCreated).toLocaleDateString()}</td>
                     </tr>
                   )
                 })}
               </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
