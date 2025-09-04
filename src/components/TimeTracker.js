import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Square, Edit2, Save, X, Tag } from 'lucide-react';

// Supabase configuration
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

function TimeTracker() {
  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [todaysTasks, setTodaysTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const timerRef = useRef(null);

  // Format time display
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Format time for input fields
  const formatTimeForInput = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Load today's tasks
  const loadTodaysTasks = async () => {
    const today = new Date().toISOString().split('T')[0];
    
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/time_entries?date=eq.${today}&order=start_time.desc`,
        {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setTodaysTasks(data);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  // Load tasks on mount
  useEffect(() => {
    loadTodaysTasks();
  }, []);

  // Timer effect - only update display, derive time from startTime
  useEffect(() => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Start new timer if running
    if (isRunning && startTime) {
      const updateElapsed = () => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setElapsedTime(elapsed);
      };
      
      // Update immediately
      updateElapsed();
      
      // Then update every 100ms
      timerRef.current = setInterval(updateElapsed, 100);
    }

    // Cleanup function
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning, startTime]);

  // Start timer
  const handleStart = () => {
    if (!taskName.trim()) {
      alert('Please enter a task name');
      return;
    }
    
    const now = Date.now();
    setStartTime(now);
    setElapsedTime(0);
    setIsRunning(true);
  };

  // Stop timer and save
  const handleStop = async () => {
    // Capture values BEFORE any state changes
    const stopTime = new Date();
    const startTimeMs = startTime; // Capture the timestamp
    const currentTaskName = taskName;
    const currentCategory = category;
    
    if (!startTimeMs) {
      console.error('No start time found');
      return;
    }
    
    const startTimeDate = new Date(startTimeMs);
    const duration = Math.floor((stopTime - startTimeDate) / 1000);
    
    // Clear the interval first
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Stop the timer visually
    setIsRunning(false);
    
    // Prepare data for saving
    const taskData = {
      task_name: currentTaskName,
      category: currentCategory || null,
      start_time: startTimeDate.toISOString(),
      stop_time: stopTime.toISOString(),
      duration: duration,
      date: new Date().toISOString().split('T')[0],
    };
    
    console.log('Saving task data:', taskData); // Debug log
    
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/time_entries`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal',
        },
        body: JSON.stringify(taskData),
      });
      
      if (response.ok) {
        // Only reset state after successful save
        setElapsedTime(0);
        setStartTime(null);
        setTaskName('');
        setCategory('');
        loadTodaysTasks();
        console.log('Task saved successfully');
      } else {
        const errorText = await response.text();
        console.error('Failed to save task:', response.status, errorText);
        alert(`Failed to save task: ${response.status} ${errorText}`);
        // Keep timer stopped but don't clear the data
      }
    } catch (error) {
      console.error('Error saving task:', error);
      alert(`Error saving task: ${error.message}`);
      // Keep timer stopped but don't clear the data
    }
  };

  // Start editing
  const startEdit = (task) => {
    setEditingId(task.id);
    setEditForm({
      task_name: task.task_name,
      category: task.category || '',
      start_time: formatTimeForInput(task.start_time),
      stop_time: formatTimeForInput(task.stop_time),
      date: task.date,
    });
  };

  // Save edit
  const saveEdit = async () => {
    const date = editForm.date;
    const startDateTime = `${date}T${editForm.start_time}:00`;
    const stopDateTime = `${date}T${editForm.stop_time}:00`;
    
    const startTime = new Date(startDateTime);
    const stopTime = new Date(stopDateTime);
    const duration = Math.floor((stopTime - startTime) / 1000);
    
    const updateData = {
      task_name: editForm.task_name,
      category: editForm.category || null,
      start_time: startTime.toISOString(),
      stop_time: stopTime.toISOString(),
      duration: duration,
    };
    
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/time_entries?id=eq.${editingId}`,
        {
          method: 'PATCH',
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify(updateData),
        }
      );
      
      if (response.ok) {
        setEditingId(null);
        setEditForm({});
        loadTodaysTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  // Calculate total time for today
  const totalSeconds = todaysTasks.reduce((sum, task) => sum + (task.duration || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
          <Clock className="text-blue-600" />
          Time Tracker
        </h1>
        
        {/* Timer Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task Name
                </label>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="What are you working on?"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isRunning}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category (optional)
                </label>
                <div className="relative">
                  <Tag className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Work, Personal, Exercise"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isRunning}
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-4xl font-mono font-bold text-gray-900">
                {formatTime(elapsedTime)}
              </div>
              
              <button
                onClick={isRunning ? handleStop : handleStart}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                  isRunning
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isRunning ? (
                  <>
                    <Square size={20} />
                    Stop
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    Start
                  </>
                )}
              </button>
            </div>
            
            {isRunning && (
              <div className="text-sm text-gray-600">
                Working on: <span className="font-semibold">{taskName}</span>
                {category && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-md">
                    {category}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Today's Tasks */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Today's Tasks</h2>
            <div className="text-sm text-gray-600">
              Total: <span className="font-semibold">{formatTime(totalSeconds)}</span>
            </div>
          </div>
          
          {todaysTasks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No tasks recorded yet today</p>
          ) : (
            <div className="space-y-2">
              {todaysTasks.map((task) => (
                <div
                  key={task.id}
                  className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50"
                >
                  {editingId === task.id ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editForm.task_name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, task_name: e.target.value })
                          }
                          className="px-2 py-1 border border-gray-300 rounded"
                        />
                        <input
                          type="text"
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                          placeholder="Category"
                          className="px-2 py-1 border border-gray-300 rounded"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="time"
                          value={editForm.start_time}
                          onChange={(e) =>
                            setEditForm({ ...editForm, start_time: e.target.value })
                          }
                          className="px-2 py-1 border border-gray-300 rounded"
                        />
                        <input
                          type="time"
                          value={editForm.stop_time}
                          onChange={(e) =>
                            setEditForm({ ...editForm, stop_time: e.target.value })
                          }
                          className="px-2 py-1 border border-gray-300 rounded"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={saveEdit}
                          className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          <Save size={16} />
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditForm({});
                          }}
                          className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                        >
                          <X size={16} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{task.task_name}</span>
                          {task.category && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md">
                              {task.category}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatTimeForInput(task.start_time)} -{' '}
                          {formatTimeForInput(task.stop_time)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold">
                          {formatTime(task.duration || 0)}
                        </span>
                        <button
                          onClick={() => startEdit(task)}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <Edit2 size={18} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TimeTracker;