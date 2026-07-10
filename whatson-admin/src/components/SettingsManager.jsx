import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, MapPin, Tag } from 'lucide-react';

const BASE_URL = 'http://192.168.100.228:3000/api/admin';

const SettingsManager = () => {
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [newCity, setNewCity] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, cityRes] = await Promise.all([
        axios.get(`${BASE_URL}/categories`),
        axios.get(`${BASE_URL}/cities`)
      ]);
      setCategories(catRes.data.data);
      setCities(cityRes.data.data);
    } catch (e) { 
      console.error("Error fetching settings", e); 
    }
  };

  const addItem = async (type, name) => {
    if (!name.trim()) return;
    try {
      await axios.post(`${BASE_URL}/${type}`, { name });
      type === 'categories' ? setNewCat('') : setNewCity('');
      fetchData();
    } catch (e) { 
      alert(`${name} already exists!`); 
    }
  };

  const deleteItem = async (type, id) => {
    if (window.confirm("Are you sure? This might affect existing events/venues.")) {
      try {
        await axios.delete(`${BASE_URL}/${type}/${id}`);
        fetchData();
      } catch (e) { 
        alert("Failed to delete item."); 
      }
    }
  };

  return (
    <div className="admin-panel-content container-fluid p-4">
      <div className="panel-header mb-4">
        <h1 className="main-title">App Configuration</h1>
        <p className="main-subtitle">Manage the master lists for categories and cities.</p>
      </div>

      <div className="row g-4">
        
        {/* Category Management */}
        <div className="col-12 col-lg-6">
          <div className="content-card h-100">
            <div className="moderation-header">
              <div className="icon-badge">
                <Tag size={20} color="#008e6d" />
              </div>
              <h3>Event Categories</h3>
            </div>
            
            <div className="settings-input-group">
              <input 
                className="admin-input" 
                placeholder="Add Category..." 
                value={newCat} 
                onChange={(e) => setNewCat(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem('categories', newCat)}
              />
              <button className="broadcast-btn add-btn-size" onClick={() => addItem('categories', newCat)}>
                <Plus size={20} />
              </button>
            </div>

            <div className="list-scroll-container">
              {categories.map(cat => (
                <div key={cat.id} className="item-card settings-hover-effect">
                  <span className="item-text">{cat.name}</span>
                  <div className="delete-btn-wrapper" onClick={() => deleteItem('categories', cat.id)}>
                    <Trash2 size={16} color="#ef4444" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* City Management */}
        <div className="col-12 col-lg-6">
          <div className="content-card h-100">
            <div className="moderation-header">
              <div className="icon-badge">
                <MapPin size={20} color="#008e6d" />
              </div>
              <h3>Active Cities</h3>
            </div>
            
            <div className="settings-input-group">
              <input 
                className="admin-input" 
                placeholder="Add City..." 
                value={newCity} 
                onChange={(e) => setNewCity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem('cities', newCity)}
              />
              <button className="broadcast-btn add-btn-size" onClick={() => addItem('cities', newCity)}>
                <Plus size={20} />
              </button>
            </div>

            <div className="list-scroll-container">
              {cities.map(city => (
                <div key={city.id} className="item-card settings-hover-effect">
                  <span className="item-text">{city.name}</span>
                  <div className="delete-btn-wrapper" onClick={() => deleteItem('cities', city.id)}>
                    <Trash2 size={16} color="#ef4444" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      <style>{`
        .admin-panel-content {
          padding: 40px;
          background-color: #f8f9fa;
          min-height: 100vh;
          font-family: 'Inter', -apple-system, sans-serif;
        }
        .panel-header { margin-bottom: 24px; }
        .main-title { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0; }
        .main-subtitle { color: #64748b; margin-top: 5px; font-size: 14px; }
        .content-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
          border: 1px solid #f1f5f9;
          width: 100%; /* Ensure card fills column */
        }
        .moderation-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
        .icon-badge { background: #f0fdfa; padding: 12px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .moderation-header h3 { font-size: 18px; font-weight: 700; color: #1e293b; margin: 0; }

        /* FIXED: Added width and box-sizing to prevent overflow */
        .settings-input-group {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          width: 100%;
          box-sizing: border-box;
        }

        .admin-input {
          flex: 1;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
          min-width: 0; /* Important: Allows input to shrink inside flex */
        }

        .admin-input:focus { border-color: #008e6d; background: #ffffff; box-shadow: 0 0 0 3px rgba(0, 142, 109, 0.05); }
        .broadcast-btn { background: #008e6d; color: #ffffff; border: none; border-radius: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
        .broadcast-btn:hover { background: #006b52; transform: translateY(-1px); }
        .add-btn-size { width: 50px; height: 45px; flex-shrink: 0; }
        .list-scroll-container { max-height: 420px; overflow-y: auto; padding-right: 6px; }
        .list-scroll-container::-webkit-scrollbar { width: 6px; }
        .list-scroll-container::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .item-card { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; background: #f8fafc; border-radius: 12px; margin-bottom: 10px; border: 1px solid #e2e8f0; transition: all 0.2s ease; }
        .settings-hover-effect:hover { background: #f1f5f9; border-color: #cbd5e1; transform: translateX(2px); }
        .item-text { font-weight: 600; color: #1e293b; text-transform: capitalize; font-size: 14px; }
        .delete-btn-wrapper { cursor: pointer; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease; background-color: #fee2e2; }
        .delete-btn-wrapper:hover { background-color: #fca5a5; transform: scale(1.05); }
      `}</style>
    </div>
  );
};

export default SettingsManager;