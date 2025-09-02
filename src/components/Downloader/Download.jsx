import axios from "axios";
import { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import "./Downloader.css";


const Download = () => {
  const [url, setUrl] = useState('');
  const [taskId, setTaskId] = useState(null);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [eta, setEta] = useState('--:--');
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');

  console.log(category)

  // Load persisted data from localStorage on mount
  useEffect(() => {
    const storedTaskId = localStorage.getItem('downloadTaskId');
    const storedStatus = localStorage.getItem('downloadStatus');
    if (storedTaskId && storedStatus && storedStatus !== 'completed' && storedStatus !== 'cancelled' && storedStatus !== 'error') {
      setTaskId(storedTaskId);
      setStatus(storedStatus);
      // Resume polling
      fetchTaskStatus(storedTaskId);
    }
  }, []);

  // Save taskId and status to localStorage when they change
  useEffect(() => {
    if (taskId) {
      localStorage.setItem('downloadTaskId', taskId);
      localStorage.setItem('downloadStatus', status);
    } else {
      localStorage.removeItem('downloadTaskId');
      localStorage.removeItem('downloadStatus');
    }
  }, [taskId, status]);

  // ✅ Show toast when download completes
  useEffect(() => {
    if (status === "completed") {
      toast.success("Download completed successfully!");
    }
  }, [status]);

  // Polling interval for status updates
  useEffect(() => {
    let intervalId;

    if (taskId && status !== 'completed' && status !== 'error' && status !== 'cancelled') {
      intervalId = setInterval(() => fetchTaskStatus(taskId), 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [taskId, status]);

  const fetchTaskStatus = async (id = taskId) => {
    try {
      const response = await axios.get(`http://13.59.45.194:5000/api/task_status/${id}`);
      const data = response.data;

      setStatus(data.status);
      setProgress(data.progress);
      setSpeed(data.speed);
      setEta(data.eta);
      setLogs(data.logs);

      if (data.status === 'completed' || data.status === 'error' || data.status === 'cancelled') {
        // Clear localStorage when done
        if (data.status === 'completed' || data.status === 'cancelled') {
          setTaskId(null);
          localStorage.removeItem('downloadTaskId');
          localStorage.removeItem('downloadStatus');
        }
      }
    } catch (error) {
      console.error('Error fetching task status:', error);
      setError('Failed to fetch task status');
    }
  };

  const startDownload = async () => {
    if (!url) {
      setError('Please enter a URL');
      return;
    }

    setError('');
    setStatus('starting');

    try {
      const response = await axios.post('http://13.59.45.194:5000/api/start_download', {
        url: url,
        category: category
      });

      setTaskId(response.data.task_id);
      setStatus(response.data.status);
    } catch (error) {
      console.error('Error starting download:', error);
      setError('Failed to start download');
      setStatus('error');
    }
  };

  const pauseDownload = async () => {
    try {
      await axios.post(`http://13.59.45.194:5000/api/pause_download/${taskId}`);
      setStatus('paused');
    } catch (error) {
      console.error('Error pausing download:', error);
      setError('Failed to pause download');
    }
  };

  const resumeDownload = async () => {
    try {
      await axios.post(`http://13.59.45.194:5000/api/resume_download/${taskId}`);
      setStatus('downloading');
    } catch (error) {
      console.error('Error resuming download:', error);
      setError('Failed to resume download');
    }
  };

  const cancelDownload = async () => {
    try {
      await axios.post(`http://13.59.45.194:5000/api/cancel_download/${taskId}`);
      setStatus('cancelled');
      setTaskId(null);
      setProgress(0);
      localStorage.removeItem('downloadTaskId');
      localStorage.removeItem('downloadStatus');
    } catch (error) {
      console.error('Error cancelling download:', error);
      setError('Failed to cancel download');
    }
  };

  const resetDownloader = () => {
    setUrl('');
    setTaskId(null);
    setStatus('idle');
    setProgress(0);
    setSpeed(0);
    setEta('--:--');
    setLogs([]);
    setError('');
    localStorage.removeItem('downloadTaskId');
    localStorage.removeItem('downloadStatus');
  };

  return (
    <div className='downloader-container'>
      {/* ✅ Add Toaster once at root */}
      <Toaster position="top-right" reverseOrder={false} />

      <h2>File Downloader</h2>

      {error && (
        <div className="error-message animate-fade-in">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      <div className="input-section animate-slide-up">
        <input
          type="text"
          placeholder="Enter download URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="downloader-input"
          disabled={status === 'downloading' || status === 'paused'}
        />

        {!taskId ? (
          <button
            onClick={startDownload}
            className="downloader-btn primary animate-pulse-hover"
            disabled={!url || !category}
          >
            Start Download
          </button>
        ) : (
          <button
            onClick={resetDownloader}
            className="downloader-btn secondary animate-pulse-hover"
          >
            New Download
          </button>
        )}
      </div>

      {taskId && (
        <div className="download-status animate-fade-in">
          <div className="progress-section">
            <div className="progress-bar">
              <div
                className="progress-fill animate-progress"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="progress-text">{progress.toFixed(1)}%</span>
          </div>

          <div className="stats">
            <div className="stat animate-slide-left">
              <span className="stat-label">Status:</span>
              <span className="stat-value">{status}</span>
            </div>
            <div className="stat animate-slide-left" style={{ animationDelay: '0.1s' }}>
              <span className="stat-label">Speed:</span>
              <span className="stat-value">{speed}</span>
            </div>
            <div className="stat animate-slide-left" style={{ animationDelay: '0.2s' }}>
              <span className="stat-label">ETA:</span>
              <span className="stat-value">{eta}</span>
            </div>
          </div>

          <div className="control-buttons">
            {status === 'downloading' && (
              <button onClick={pauseDownload} className="control-btn pause animate-bounce-hover">
                Pause
              </button>
            )}

            {status === 'paused' && (
              <button onClick={resumeDownload} className="control-btn resume animate-bounce-hover">
                Resume
              </button>
            )}

            {(status === 'downloading' || status === 'paused') && (
              <button onClick={cancelDownload} className="control-btn cancel animate-bounce-hover">
                Cancel
              </button>
            )}
          </div>

          {logs.length > 0 && (
            <div className="logs-section animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <h3>Recent Logs</h3>
              <div className="logs-container">
                {logs.map((log, index) => (
                  <div key={index} className="log-entry" style={{ animationDelay: `${index * 0.1}s` }}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="file-type-section">
        <select name="videoCategory" id="videoCategory" onChange={(e) => setCategory(e.target.value)}>
          <option value="">-- Select Category --</option>
          <option value="education">Education</option>
          <option value="entertainment">Entertainment</option>
          <option value="music">Music</option>
          <option value="sports">Sports</option>
          <option value="news">News</option>
          <option value="gaming">Gaming</option>
          <option value="technology">Technology</option>
          <option value="comedy">Comedy</option>
          <option value="lifestyle">Lifestyle</option>
          <option value="travel">Travel</option>
          <option value="food">Food</option>
          <option value="health">Health & Fitness</option>
          <option value="vlog">Vlog</option>
          <option value="fashion">Fashion & Beauty</option>
          <option value="documentary">Documentary</option>
          <option value="science">Science</option>
          <option value="animation">Animation</option>
          <option value="review">Reviews</option>
          <option value="tutorial">Tutorials</option>
          <option value="motivation">Motivation</option>
          <option value="film">Short Films</option>
          <option value="religion">Religion & Spirituality</option>
          <option value="kids">Kids</option>
          <option value="finance">Finance</option>
          <option value="pets">Pets & Animals</option>
          <option value="cars">Auto & Vehicles</option>
          <option value="real_estate">Real Estate</option>
          <option value="event">Events</option>
          <option value="other">Other</option>
        </select>

        <select name="fileType" id="fileType" onChange={(e) => setCategory(e.target.value)}>
          <option value="">-- Select File Type --</option>
          <option value="pdf">PDF (.pdf)</option>
          <option value="doc">Word Document (.doc)</option>
          <option value="docx">Word Document (.docx)</option>
          <option value="odt">OpenDocument Text (.odt)</option>
          <option value="rtf">Rich Text Format (.rtf)</option>
          <option value="txt">Plain Text (.txt)</option>
          <option value="md">Markdown (.md)</option>
          <option value="tex">LaTeX (.tex)</option>
          <option value="xls">Excel Spreadsheet (.xls)</option>
          <option value="xlsx">Excel Spreadsheet (.xlsx)</option>
          <option value="csv">Comma-Separated Values (.csv)</option>
          <option value="ods">OpenDocument Spreadsheet (.ods)</option>
          <option value="tsv">Tab-Separated Values (.tsv)</option>
          <option value="ppt">PowerPoint Presentation (.ppt)</option>
          <option value="pptx">PowerPoint Presentation (.pptx)</option>
          <option value="odp">OpenDocument Presentation (.odp)</option>
          <option value="key">Keynote Presentation (.key)</option>
          <option value="jpg">JPEG (.jpg, .jpeg)</option>
          <option value="png">PNG (.png)</option>
          <option value="gif">GIF (.gif)</option>
          <option value="bmp">Bitmap (.bmp)</option>
          <option value="svg">SVG (.svg)</option>
          <option value="webp">WebP (.webp)</option>
          <option value="tiff">TIFF (.tiff)</option>
          <option value="zip">ZIP Archive (.zip)</option>
          <option value="rar">RAR Archive (.rar)</option>
          <option value="7z">7-Zip Archive (.7z)</option>
          <option value="tar">TAR Archive (.tar)</option>
          <option value="gz">Gzip (.gz)</option>
          <option value="html">HTML (.html, .htm)</option>
          <option value="css">CSS (.css)</option>
          <option value="js">JavaScript (.js)</option>
          <option value="json">JSON (.json)</option>
          <option value="xml">XML (.xml)</option>
          <option value="py">Python (.py)</option>
          <option value="java">Java (.java)</option>
          <option value="cpp">C++ (.cpp)</option>
          <option value="c">C (.c)</option>
          <option value="php">PHP (.php)</option>
          <option value="mp4">Video (.mp4)</option>
          <option value="mp3">Audio (.mp3)</option>
          <option value="wav">Audio (.wav)</option>
          <option value="mov">Video (.mov)</option>
          <option value="avi">Video (.avi)</option>
          <option value="exe">Executable (.exe)</option>
          <option value="apk">Android Package (.apk)</option>
          <option value="iso">Disk Image (.iso)</option>
          <option value="dll">Dynamic Link Library (.dll)</option>
          <option value="log">Log File (.log)</option>
          <option value="bak">Backup File (.bak)</option>
          <option value="other">Other</option>
        </select>
      </div>

    </div>
  );
};

export default Download;