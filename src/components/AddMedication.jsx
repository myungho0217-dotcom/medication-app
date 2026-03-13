import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, X } from 'lucide-react';

export default function AddMedication({ onAdd }) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [times, setTimes] = useState(['09:00']);
  const [note, setNote] = useState('');

  const handleAddTime = () => {
    if (times.length < 4) {
      setTimes([...times, '12:00']);
    }
  };

  const handleRemoveTime = (index) => {
    const newTimes = times.filter((_, i) => i !== index);
    setTimes(newTimes);
  };

  const handleTimeChange = (index, value) => {
    const newTimes = [...times];
    newTimes[index] = value;
    setTimes(newTimes);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !startDate || !endDate || times.length === 0) {
      alert('필수 항목을 모두 입력해주세요.');
      return;
    }

    const newMedication = {
      id: uuidv4(),
      name,
      startDate,
      endDate,
      times: times.sort(), // 시간을 오름차순으로 정렬
      note,
      createdAt: new Date().toISOString()
    };

    onAdd(newMedication);
    
    // 폼 초기화
    setName('');
    setStartDate('');
    setEndDate('');
    setTimes(['09:00']);
    setNote('');
  };

  return (
    <div className="add-medication glass" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
      <h2 style={{ marginBottom: '1.5rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Plus size={24} />
        새 약품 등록
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">약 이름 <span style={{color: 'var(--danger)'}}>*</span></label>
          <input 
            type="text" 
            className="form-control" 
            placeholder="예: 혈압약, 타이레놀" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group" style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">복용 시작일 <span style={{color: 'var(--danger)'}}>*</span></label>
            <input 
              type="date" 
              className="form-control" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="form-label">복용 종료일 <span style={{color: 'var(--danger)'}}>*</span></label>
            <input 
              type="date" 
              className="form-control" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>복용 시간 (하루 최대 4회) <span style={{color: 'var(--danger)'}}>*</span></span>
            {times.length < 4 && (
              <button 
                type="button" 
                onClick={handleAddTime}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '600', cursor: 'pointer', fontSize: '0.875rem' }}
              >
                + 시간 추가
              </button>
            )}
          </label>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {times.map((time, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input 
                  type="time" 
                  className="form-control" 
                  value={time}
                  onChange={(e) => handleTimeChange(index, e.target.value)}
                  required
                />
                {times.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => handleRemoveTime(index)}
                    style={{ background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">특이사항 (노트)</label>
          <textarea 
            className="form-control" 
            placeholder="예: 식후 30분에 복용" 
            value={note}
            onChange={(e) => setNote(e.target.value)}
          ></textarea>
        </div>

        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '2rem', padding: '1rem', fontSize: '1.125rem' }}>
          약품 등록하기
        </button>
      </form>
    </div>
  );
}
