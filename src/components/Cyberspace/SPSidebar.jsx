// src/components/SPSidebar.js
import React, { useState } from 'react';
import './Space.css'; // Component-specific CSS
import { useDispatch } from 'react-redux';
import { Category } from '../../store/categorySlice';

const videoCategories = [
  "Education", "Entertainment", "Music", "Sports", "News", "Gaming",
  "Technology", "Comedy", "Lifestyle", "Travel", "Food", "Health & Fitness",
  "Vlog", "Fashion & Beauty", "Documentary", "Science", "Animation", "Reviews",
  "Tutorials", "Motivation", "Short Films", "Religion & Spirituality", "Kids",
  "Finance", "Pets & Animals", "Auto & Vehicles", "Real Estate", "Events", "Other"
];

const fileTypes = [
  { label: "PDF (.pdf)", value: "pdf" },
  { label: "Word Document (.doc)", value: "doc" },
  { label: "Word Document (.docx)", value: "docx" },
  { label: "OpenDocument Text (.odt)", value: "odt" },
  { label: "Rich Text Format (.rtf)", value: "rtf" },
  { label: "Plain Text (.txt)", value: "txt" },
  { label: "Markdown (.md)", value: "md" },
  { label: "LaTeX (.tex)", value: "tex" },
  { label: "Excel Spreadsheet (.xls)", value: "xls" },
  { label: "Excel Spreadsheet (.xlsx)", value: "xlsx" },
  { label: "Comma-Separated Values (.csv)", value: "csv" },
  { label: "OpenDocument Spreadsheet (.ods)", value: "ods" },
  { label: "Tab-Separated Values (.tsv)", value: "tsv" },
  { label: "PowerPoint Presentation (.ppt)", value: "ppt" },
  { label: "PowerPoint Presentation (.pptx)", value: "pptx" },
  { label: "OpenDocument Presentation (.odp)", value: "odp" },
  { label: "Keynote Presentation (.key)", value: "key" },
  { label: "JPEG (.jpg, .jpeg)", value: "jpg" },
  { label: "PNG (.png)", value: "png" },
  { label: "GIF (.gif)", value: "gif" },
  { label: "Bitmap (.bmp)", value: "bmp" },
  { label: "SVG (.svg)", value: "svg" },
  { label: "WebP (.webp)", value: "webp" },
  { label: "TIFF (.tiff)", value: "tiff" },
  { label: "ZIP Archive (.zip)", value: "zip" },
  { label: "RAR Archive (.rar)", value: "rar" },
  { label: "7-Zip Archive (.7z)", value: "7z" },
  { label: "TAR Archive (.tar)", value: "tar" },
  { label: "Gzip (.gz)", value: "gz" },
  { label: "HTML (.html, .htm)", value: "html" },
  { label: "CSS (.css)", value: "css" },
  { label: "JavaScript (.js)", value: "js" },
  { label: "JSON (.json)", value: "json" },
  { label: "XML (.xml)", value: "xml" },
  { label: "Python (.py)", value: "py" },
  { label: "Java (.java)", value: "java" },
  { label: "C++ (.cpp)", value: "cpp" },
  { label: "C (.c)", value: "c" },
  { label: "PHP (.php)", value: "php" },
  { label: "Video (.mp4)", value: "mp4" },
  { label: "Audio (.mp3)", value: "mp3" },
  { label: "Audio (.wav)", value: "wav" },
  { label: "Video (.mov)", value: "mov" },
  { label: "Video (.avi)", value: "avi" },
  { label: "Executable (.exe)", value: "exe" },
  { label: "Android Package (.apk)", value: "apk" },
  { label: "Disk Image (.iso)", value: "iso" },
  { label: "Dynamic Link Library (.dll)", value: "dll" },
  { label: "Log File (.log)", value: "log" },
  { label: "Backup File (.bak)", value: "bak" },
  { label: "Other", value: "other" },
];


const SPSidebar = () => {

  const [query, setQuery] = useState('');
  const dispatch = useDispatch();

  const SelectCategory = (e) => {
    dispatch(Category(e))
  }

  return (
    <aside className="sp-sidebar">
      <input type="text" placeholder='Search Category' onChange={(e) => setQuery(e.target.value)} className='category-search-siderbar' />
      <div className="sidebar-section">
        <h1>Video Types</h1>
        <ul className="sidebar-menu">
          {videoCategories.filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((category, index) => (
            <li onClick={() => SelectCategory(category)} key={index} className="menu-item">
              {category}
            </li>
          ))}
        </ul>
      </div>
      <div className="sidebar-section">
        <h1>File Types</h1>
        <ul className="sidebar-menu">
          {fileTypes
            .filter(({ label }) => label.toLowerCase().includes(query.toLowerCase()))
            .map(({ label, value }, index) => (
              <li onClick={() => SelectCategory(value)} key={index} className="menu-item">
                {label}
              </li>
            ))}
        </ul>
      </div>
    </aside>
  );
};

export default SPSidebar;
