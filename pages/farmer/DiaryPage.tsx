import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { DiaryEntry } from '../../types';
import { getDiaryEntries, addDiaryEntry } from '../../services/mockService';
import { format } from 'date-fns';
import { Plus, BookOpen, Calendar, Tag, Save, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const DiaryPage: React.FC = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DiaryEntry[]>(getDiaryEntries(user?.id || ''));
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [newEntry, setNewEntry] = useState({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    tags: ''
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const entry: DiaryEntry = {
      id: Date.now().toString(),
      userId: user.id,
      date: new Date(newEntry.date).toISOString(),
      title: newEntry.title,
      notes: newEntry.notes,
      tags: newEntry.tags.split(',').map(t => t.trim()).filter(t => t),
    };

    addDiaryEntry(entry);
    setEntries(getDiaryEntries(user.id));
    setIsAdding(false);
    setNewEntry({
      title: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      tags: ''
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-[#139E1C] text-white p-6 pb-12 rounded-b-[2rem] shadow-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-10 -mt-10 blur-xl"></div>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center">
              <BookOpen className="mr-2" /> Farm Diary
            </h1>
            <p className="text-green-100 text-sm opacity-90">Keep track of your farm activities</p>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-6 relative z-20">
        {!isAdding && (
           <button 
             onClick={() => setIsAdding(true)}
             className="w-full bg-white p-4 rounded-xl shadow-md border border-gray-100 flex items-center justify-center text-[#139E1C] font-bold hover:bg-green-50 transition-colors"
           >
             <Plus className="mr-2" /> Add New Entry
           </button>
        )}

        {isAdding && (
          <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 animate-fade-in-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">New Activity</h3>
              <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">Date</label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-3 text-gray-400" />
                  <input 
                    type="date"
                    required
                    className="w-full pl-10 p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                    value={newEntry.date}
                    onChange={e => setNewEntry({...newEntry, date: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">Activity Title</label>
                <input 
                  type="text"
                  placeholder="e.g., Applied Fertilizer"
                  required
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                  value={newEntry.title}
                  onChange={e => setNewEntry({...newEntry, title: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">Notes</label>
                <textarea 
                  rows={3}
                  placeholder="Details about the activity..."
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                  value={newEntry.notes}
                  onChange={e => setNewEntry({...newEntry, notes: e.target.value})}
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1 uppercase">Tags (comma separated)</label>
                <div className="relative">
                  <Tag size={16} className="absolute left-3 top-3 text-gray-400" />
                  <input 
                    type="text"
                    placeholder="e.g., Planting, Seeds, Chemicals"
                    className="w-full pl-10 p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-[#139E1C] focus:border-[#139E1C]"
                    value={newEntry.tags}
                    onChange={e => setNewEntry({...newEntry, tags: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button fullWidth type="submit">
                  <Save size={18} className="mr-2" /> Save Entry
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="mt-6 space-y-4">
          <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide ml-1">Recent Entries</h3>
          
          {entries.length === 0 ? (
            <div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
              <BookOpen size={40} className="mx-auto mb-2 opacity-20" />
              <p>No diary entries yet.</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#139E1C]"></div>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-gray-800 text-lg">{entry.title}</h4>
                    <p className="text-xs text-gray-500 flex items-center mt-1">
                      <Calendar size={12} className="mr-1" />
                      {format(new Date(entry.date), 'MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-3">{entry.notes}</p>
                
                <div className="flex flex-wrap gap-2">
                  {entry.tags.map((tag, idx) => (
                    <span key={idx} className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded-md font-medium border border-green-100">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};