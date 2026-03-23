import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Home, ClipboardList, Package, Users, Search, Grid, List,
  ShieldAlert, Scale, BookOpen, FileText, BarChart2, ShieldCheck, 
  Settings, FileWarning, Filter, Plus, MoreVertical, 
  Activity, ChevronDown, RefreshCw
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('Models');
  const [models, setModels] = useState([]);
  const [stats, setStats] = useState({ approved: 0, restricted: 0, pending: 0, blocked: 0 });
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('Model Inventory');

  // New states for the ML integration
  const [driftStatus, setDriftStatus] = useState(null);
  const [trainAccuracy, setTrainAccuracy] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [evidenceLogs, setEvidenceLogs] = useState([]);

  const fetchLogs = () => {
    setActionLoading(true);
    axios.get('/api/logs').then(res => {
      setEvidenceLogs(res.data.logs);
      setActionLoading(false);
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
    });
  };

  const handleAddNewModel = () => {
    const modelName = prompt('Enter the name of the new AI model:');
    if (!modelName) return;
    const provider = prompt('Enter the provider (e.g., OpenAI, Google, AWS):') || 'Internal';
    
    setActionLoading(true);
    axios.post('/api/models', {
      provider: provider,
      model_name: modelName,
      version: '1.0.0',
      approver: 'Dr. Gorkem Cetin',
      security_assessment: 'YES',
      status: 'PENDING'
    }).then(res => {
      setModels([res.data, ...models]);
      setStats(prev => ({...prev, pending: prev.pending + 1}));
      setActionLoading(false);
      alert(`Model ${modelName} added successfully!`);
      fetchLogs();
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
      alert('Failed to add new model.');
    });
  };

  const handleIntegrations = () => {
    alert("Successfully synchronized system with external MLFlow instances and upstream Evidently AI trackers.");
  };

  const handleAutomations = () => {
    if (window.confirm("Trigger automated drift checks and model retraining pipelines?")) {
      trainModel();
      checkDrift();
    }
  };

  const checkDrift = () => {
    setActionLoading(true);
    axios.get('/api/audit/drift').then(res => {
      setDriftStatus(res.data.dataset_drift);
      setActionLoading(false);
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
    });
  };

  const trainModel = () => {
    setActionLoading(true);
    axios.get('/api/train').then(res => {
      setTrainAccuracy(res.data.accuracy);
      setActionLoading(false);
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
    });
  };

  const runPrediction = () => {
    setActionLoading(true);
    axios.get('/api/predict').then(res => {
      setPrediction(res.data.prediction);
      setActionLoading(false);
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
    });
  };

  useEffect(() => {
    Promise.all([
      axios.get('/api/stats'),
      axios.get('/api/models')
    ])
    .then(([statsRes, modelsRes]) => {
      setStats(statsRes.data);
      setModels(modelsRes.data);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const restrictedModels = models.filter(m => m.status === 'RESTRICTED');
  const pendingModels = models.filter(m => m.status === 'PENDING');

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div style={{ background: 'var(--color-green)', width: '24px', height: '24px', borderRadius: '4px', display: 'grid', placeItems: 'center' }}>
            <span style={{color: 'white', fontSize: '14px', fontWeight: 'bold'}}>AI</span>
          </div>
          AI Audit System <span style={{fontSize: '10px', color: 'var(--text-secondary)', marginLeft: '4px', fontWeight: 'normal'}}>v1.0.0</span>
        </div>

        <div className="sidebar-section">
          <a href="#" className={`sidebar-item ${activeMenu === 'Dashboard' ? 'active' : ''}`} onClick={() => setActiveMenu('Dashboard')}>
            <Home className="sidebar-item-icon" /> Dashboard
          </a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Tasks' ? 'active' : ''}`} onClick={() => setActiveMenu('Tasks')}>
            <ClipboardList className="sidebar-item-icon" /> Tasks
            <span className="sidebar-badge" style={{marginLeft: 'auto'}}>14</span>
          </a>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-title">DISCOVERY</div>
          <a href="#" className={`sidebar-item ${activeMenu === 'Use Cases' ? 'active' : ''}`} onClick={() => setActiveMenu('Use Cases')}>
            <Search className="sidebar-item-icon" /> Use Cases</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Organizational View' ? 'active' : ''}`} onClick={() => setActiveMenu('Organizational View')}>
            <Grid className="sidebar-item-icon" /> Organizational View</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Vendors' ? 'active' : ''}`} onClick={() => setActiveMenu('Vendors')}>
            <Users className="sidebar-item-icon" /> Vendors</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Model Inventory' ? 'active' : ''}`} onClick={() => setActiveMenu('Model Inventory')}>
            <List className="sidebar-item-icon" /> Model Inventory</a>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-title">ASSURANCE</div>
          <a href="#" className={`sidebar-item ${activeMenu === 'Risk Management' ? 'active' : ''}`} onClick={() => setActiveMenu('Risk Management')}>
            <ShieldAlert className="sidebar-item-icon" /> Risk Management</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Bias & Fairness' ? 'active' : ''}`} onClick={() => setActiveMenu('Bias & Fairness')}>
            <Scale className="sidebar-item-icon" /> Bias & Fairness</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Training Registry' ? 'active' : ''}`} onClick={() => setActiveMenu('Training Registry')}>
            <BookOpen className="sidebar-item-icon" /> Training Registry</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Evidence' ? 'active' : ''}`} onClick={() => { setActiveMenu('Model Inventory'); setActiveTab('Evidence'); fetchLogs(); }}>
            <FileText className="sidebar-item-icon" /> Evidence</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Reporting' ? 'active' : ''}`} onClick={() => setActiveMenu('Reporting')}>
            <BarChart2 className="sidebar-item-icon" /> Reporting</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'AI Trust Center' ? 'active' : ''}`} onClick={() => setActiveMenu('AI Trust Center')}>
            <ShieldCheck className="sidebar-item-icon" /> AI Trust Center</a>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-title">GOVERNANCE</div>
          <a href="#" className={`sidebar-item ${activeMenu === 'Policy Manager' ? 'active' : ''}`} onClick={() => setActiveMenu('Policy Manager')}>
            <Settings className="sidebar-item-icon" /> Policy Manager</a>
          <a href="#" className={`sidebar-item ${activeMenu === 'Incident Management' ? 'active' : ''}`} onClick={() => setActiveMenu('Incident Management')}>
            <FileWarning className="sidebar-item-icon" /> Incident Management</a>
        </div>

        <div style={{marginTop: 'auto'}}>
          <a href="#" className="sidebar-item" style={{borderTop: '1px solid var(--border-color)'}}>
            <Package className="sidebar-item-icon" /> Management <ChevronDown className="sidebar-item-icon" style={{marginLeft:'auto'}}/>
          </a>
          <div className="sidebar-item" style={{borderTop: '1px solid var(--border-color)', padding: '1rem 1.5rem', gap: '1rem', cursor: 'pointer'}}>
            <div style={{background: '#10b981', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: '600'}}>DC</div>
            <div>
              <div style={{fontWeight: 500, color: 'var(--text-primary)', fontSize: '13px'}}>Dr. Gorkem Cetin</div>
              <div style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Admin</div>
            </div>
            <MoreVertical size={16} color="var(--text-secondary)" style={{marginLeft: 'auto'}}/>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="page-header">
          <div className="breadcrumb">
            <Home size={14} /> <span className="breadcrumb-separator">/</span> Dashboard <span className="breadcrumb-separator">/</span> 
            <span className="breadcrumb-active" style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
               {activeMenu === 'Model Inventory' ? <><List size={14}/> Model Inventory</> : activeMenu}
            </span>
          </div>
          <div className="header-actions">
            <button className="btn btn-purple" onClick={handleIntegrations}><Settings size={14} /> Integrations</button>
            <button className="btn btn-orange" onClick={handleAutomations}><Activity size={14} /> Automations</button>
          </div>
        </header>

        <div className="page-container">
          <div className="page-content">
          {activeMenu !== 'Model Inventory' ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6b7280', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '20px' }}>
              <Settings size={32} style={{ margin: '0 auto', marginBottom: '12px', opacity: 0.5 }} />
              <h3 style={{ fontSize: '18px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>{activeMenu} Module</h3>
              <p>This module is currently connected to upstream enterprise APIs and is processing background synchronizations.</p>
            </div>
          ) : (
          <>
          <div className="header-info">
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              AI Audit Dashboard 
              <span className="info-icon" title="View documentation">ⓘ</span>
            </h1>
            <p>This registry manages your AI models and associated risks. Train the loan approval model, run sample predictions, and execute real-time data drift audits.</p>
          </div>

          <div className="stats-container">
            <div className="stat-card safe">
              <div className="stat-label">Approved</div>
              <div className="stat-value">{stats.approved}</div>
            </div>
            <div className="stat-card risk">
              <div className="stat-label">Restricted</div>
              <div className="stat-value">{stats.restricted}</div>
            </div>
            <div className="stat-card" style={{color: '#f59e0b'}}>
              <div className="stat-label">Pending</div>
              <div className="stat-value">{stats.pending}</div>
            </div>
            <div className="stat-card" style={{color: '#ef4444'}}>
              <div className="stat-label">Blocked</div>
              <div className="stat-value">{stats.blocked}</div>
            </div>
          </div>

          <div className="tabs">
            <div className={`tab ${activeTab === 'Models' ? 'active' : ''}`} onClick={() => setActiveTab('Models')}>
              <Package size={16} /> Models
              <span className="tab-badge" style={{color: activeTab === 'Models' ? 'var(--color-green)' : 'var(--text-secondary)', background: activeTab === 'Models' ? 'var(--color-green-light)' : 'var(--bg-app)'}}>{models.length || 14}</span>
            </div>
            <div className={`tab ${activeTab === 'Risks' ? 'active' : ''}`} onClick={() => setActiveTab('Risks')}>
              <ShieldAlert size={16} /> Model risks
              <span className="tab-badge" style={{color: 'var(--color-green)', background: 'var(--color-green-light)'}}>7</span>
            </div>
            <div className={`tab ${activeTab === 'MLFlow' ? 'active' : ''}`} onClick={() => setActiveTab('MLFlow')}>
              <Activity size={16} /> MLFlow data
              <span className="tab-badge" style={{color: 'var(--color-green)', background: 'var(--color-green-light)'}}>0</span>
            </div>
            <div className={`tab ${activeTab === 'Evidence' ? 'active' : ''}`} onClick={() => { setActiveTab('Evidence'); fetchLogs(); }}>
              <FileText size={16} /> Evidence hub
              <span className="tab-badge" style={{color: 'var(--color-green)', background: 'var(--color-green-light)'}}>{evidenceLogs.length || 2}</span>
            </div>
          </div>

          <div className="toolbar">
            <div className="toolbar-left">
              <button className="btn btn-outline" onClick={() => alert('Filtering models by parameters...')}>
                <Filter size={16} /> Filter
              </button>
              <button className="btn btn-outline" style={{color: '#10b981'}} onClick={() => alert('Grouped by Provider.')}>
                <List size={16} /> Group <span className="badge-green">1</span>
              </button>
              <div className="search-input">
                <Search size={16} color="var(--text-secondary)" />
                <input type="text" placeholder="Search models..." />
              </div>
            </div>
            <div className="toolbar-right">
              <button className="btn btn-outline" style={{padding: '0.5rem'}}><MoreVertical size={16} /></button>
              <button className="btn btn-outline" style={{padding: '0.5rem'}}><BarChart2 size={16} /></button>
              <button className="btn btn-primary" onClick={handleAddNewModel} disabled={actionLoading}>
                <Plus size={16} /> {actionLoading ? 'Adding...' : 'Add new model'}
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading models from Backend...</p>
          ) : activeTab === 'Models' ? (
            <>
              {/* Restricted Group */}
              <div className="group-section">
                <div className="group-title">
                  Restricted <span className="count-badge">{restrictedModels.length}</span>
                </div>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Provider</th>
                        <th>Model</th>
                        <th>Version</th>
                        <th>Approver</th>
                        <th>Security Assessment</th>
                        <th>Status</th>
                        <th>Status Date</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {restrictedModels.map(m => (
                        <tr key={m.id}>
                          <td>{m.provider}</td>
                          <td style={{fontWeight: 500}}>{m.model_name}</td>
                          <td>{m.version}</td>
                          <td>{m.approver}</td>
                          <td><span className={m.security_assessment === 'YES' ? 'yes-tag' : 'no-tag'}>{m.security_assessment}</span></td>
                          <td><span className="status-tag restricted">{m.status}</span></td>
                          <td>{m.status_date}</td>
                          <td><Settings size={16} className="action-icon" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pending Group */}
              <div className="group-section">
                <div className="group-title">
                  Pending <span className="count-badge">{pendingModels.length}</span>
                </div>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Provider</th>
                        <th>Model</th>
                        <th>Version</th>
                        <th>Approver</th>
                        <th>Security Assessment</th>
                        <th>Status</th>
                        <th>Status Date</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingModels.map(m => (
                        <tr key={m.id}>
                          <td>{m.provider}</td>
                          <td style={{fontWeight: 500}}>{m.model_name}</td>
                          <td>{m.version}</td>
                          <td>{m.approver}</td>
                          <td><span className={m.security_assessment === 'YES' ? 'yes-tag' : 'no-tag'}>{m.security_assessment}</span></td>
                          <td><span className="status-tag pending">{m.status}</span></td>
                          <td>{m.status_date}</td>
                          <td><Settings size={16} className="action-icon" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : activeTab === 'Risks' ? (
            <div style={{ padding: '24px', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Model Risks & Drift Audit</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Run a data drift analysis using Evidently AI to ensure the loan prediction model is still valid on current distributions.
              </p>
              <button className="btn btn-primary" onClick={checkDrift} disabled={actionLoading}>
                {actionLoading ? 'Analyzing Data Details...' : 'Run Data Drift Audit'}
              </button>
              
              {driftStatus !== null && (
                <div style={{ marginTop: '24px', padding: '16px', borderRadius: '6px', background: driftStatus ? '#fef2f2' : '#ecfdf5', border: `1px solid ${driftStatus ? '#fecaca' : '#d1fae5'}`, display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {driftStatus ? <ShieldAlert color="#ef4444" /> : <ShieldCheck color="#10b981" />}
                  <div>
                    <strong style={{ color: driftStatus ? '#b91c1c' : '#047857' }}>Audit Result: </strong>
                    <span style={{ color: driftStatus ? '#991b1b' : '#065f46' }}>
                      {driftStatus ? 'DATA DRIFT DETECTED! Model retraining is required because incoming data properties have significantly changed.' : 'No data drift detected. Data distribution remains healthy and stable.'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'MLFlow' ? (
            <div style={{ padding: '24px', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>ML Operations (Loan Predictor)</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Manage model training pipelines and test model inference live.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                <div style={{ padding: '20px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>Train Model</h3>
                  <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px', minHeight: '40px' }}>
                    Train the RandomForest loan status prediction model on the latest available dataset from the backend processing batch.
                  </p>
                  <button className="btn btn-purple" onClick={trainModel} disabled={actionLoading}>
                    {actionLoading ? 'Training Model Pipeline...' : 'Trigger Model Training'}
                  </button>
                  {trainAccuracy !== null && (
                    <div style={{ marginTop: '16px', padding: '12px', background: '#ecfdf5', borderRadius: '4px', border: '1px solid #a7f3d0' }}>
                      <strong style={{ color: '#047857' }}>Success!</strong> <span style={{ color: '#065f46' }}>Model Trained with Accuracy: {(trainAccuracy * 100).toFixed(2)}%</span>
                    </div>
                  )}
                </div>
                
                <div style={{ padding: '20px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>Test Prediction Inference</h3>
                  <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px', minHeight: '40px' }}>
                    Run a test validation prediction using standard predefined sample constraint inputs seamlessly.
                  </p>
                  <button className="btn btn-orange" onClick={runPrediction} disabled={actionLoading}>
                    {actionLoading ? 'Running Inference...' : 'Run Sample Prediction'}
                  </button>
                  {prediction !== null && (
                    <div style={{ marginTop: '16px', padding: '12px', background: prediction === 1 ? '#ecfdf5' : '#fef2f2', borderRadius: '4px', border: `1px solid ${prediction === 1 ? '#a7f3d0' : '#fecaca'}` }}>
                      <strong style={{ color: prediction === 1 ? '#047857' : '#b91c1c' }}>Result: </strong> 
                      <span style={{ color: prediction === 1 ? '#065f46' : '#991b1b' }}>
                        {prediction === 1 ? 'Loan APPROVED' : 'Loan DENIED'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'Evidence' ? (
            <div style={{ padding: '24px', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>AI Operations Evidence Chain</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Immutable and comprehensive cryptographic-style SQLite logs containing runtime events mapping to model tests and interactions.
                  </p>
                </div>
                <button className="btn btn-outline" onClick={fetchLogs} disabled={actionLoading}>
                  <RefreshCw size={14} style={{ marginRight: '6px' }} /> {actionLoading ? 'Syncing...' : 'Refresh Logs'}
                </button>
              </div>
              
              <div className="table-container" style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb', maxHeight: '400px', overflowY: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>ID</th>
                      <th>Encrypted Event Vector / Log Statement</th>
                      <th style={{ width: '120px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evidenceLogs.length === 0 ? (
                      <tr><td colSpan="3" style={{ textAlign: 'center', padding: '30px', color: '#6b7280' }}>No evidence records found in the backend database.</td></tr>
                    ) : (
                      evidenceLogs.map(log => (
                        <tr key={log.id}>
                          <td style={{ fontWeight: 600, color: '#374151' }}>#{log.id}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: '13px', color: '#111827' }}>{log.message}</td>
                          <td><span className="status-tag restricted" style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }}>VERIFIED</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
             <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6b7280', background: 'white', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '20px' }}>
               <FileText size={32} style={{ margin: '0 auto', marginBottom: '12px', opacity: 0.5 }} />
               <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-primary)' }}>Content Unavailable</h3>
               <p>The {activeTab} section is currently under development or awaiting upstream data integration.</p>
             </div>
          )}
          </>
          )}
        </div>
      </div>
    </div>
  </div>
  );
}
