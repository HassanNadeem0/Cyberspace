import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { CategorySearch } from '../../store/categorySlice';
import './Space.css';

const SPHeader = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const dispatch = useDispatch(); 

  const HandleQuery = () => {
    dispatch(CategorySearch(searchTerm)); 
  };

  return (
    <header className="sp-header">
      <div className="logo">Cyberspace</div>
      <input
        type="text"
        placeholder="Search"
        className="search-input-space"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button className="search-button" onClick={HandleQuery}>Search</button>
    </header>
  );
};

export default SPHeader;
