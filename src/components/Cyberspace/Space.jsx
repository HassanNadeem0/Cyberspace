
import { useEffect, useState } from 'react';
import './Space.css';
import SPHeader from './SPHeader';
import SPSidebar from './SPSidebar';
import VideoList from './VideoList';
import axios from 'axios';


const Space = () => {
  const [videos, setDownloads] = useState([]);

  const fetchDownloads = async () => {
    try {
      const response = await axios.get("http://13.59.45.194:5000/api/downloads");
      setDownloads(response.data);
      console.log(response.data)
    } catch (error) {
      console.error("Error fetching downloads:", error);
    }
  };

  useEffect(() => {
    fetchDownloads();
  }, [])

  return (
    <div className="space-container">
      <SPHeader  />
      <div className="main-layout">
        <SPSidebar />
        <VideoList videos={videos} />
      </div>
    </div>
  );
};

export default Space;