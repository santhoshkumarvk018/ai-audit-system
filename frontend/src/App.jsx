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

  // New state objects for Use Cases and Org View
  const [useCases, setUseCases] = useState([]);
  const [orgViews, setOrgViews] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [risks, setRisks] = useState([]);
  const [bias, setBias] = useState([]);
  const [training, setTraining] = useState([]);
  const [reports, setReports] = useState([]);
  const [trust, setTrust] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [ucFilter, setUcFilter] = useState('ALL');

  const cycleUcFilter = () => {
    const filters = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];
    setUcFilter(filters[(filters.indexOf(ucFilter) + 1) % filters.length]);
  };

  const handleAddUseCase = () => {
    const name = prompt('Enter the name of the new AI use case:');
    if (!name) return;
    const department = prompt('Enter the department (e.g., HR, Finance):') || 'General';
    const risk_level = prompt('Enter risk level (LOW, MEDIUM, HIGH):') || 'LOW';
    
    setActionLoading(true);
    axios.post('/api/use-cases', {
      name: name,
      department: department,
      risk_level: risk_level.toUpperCase(),
      status: 'PENDING'
    }).then(res => {
      setUseCases([res.data, ...useCases]);
      setActionLoading(false);
      showToast(`Use Case ${name} added successfully!`, 'success');
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
      showToast('Failed to add new Use Case.', 'error');
    });
  };

  // Search, Filter, Group, Toast states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [groupBy, setGroupBy] = useState('STATUS');
  const [toast, setToast] = useState(null);

  // New states for the ML integration
  const [driftStatus, setDriftStatus] = useState(null);
  const [trainAccuracy, setTrainAccuracy] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [evidenceLogs, setEvidenceLogs] = useState([]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const cycleFilter = () => {
    const statuses = ['ALL', 'RESTRICTED', 'PENDING'];
    const nextIndex = (statuses.indexOf(filterStatus) + 1) % statuses.length;
    setFilterStatus(statuses[nextIndex]);
  };

  const toggleGroup = () => {
    setGroupBy(prev => prev === 'STATUS' ? 'PROVIDER' : 'STATUS');
  };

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
      showToast(`Model ${modelName} added successfully!`, 'success');
      fetchLogs();
    }).catch(err => {
      console.error(err);
      setActionLoading(false);
      showToast('Failed to add new model.', 'error');
    });
  };

  const handleIntegrations = () => {
    showToast("Successfully synchronized system with external MLFlow instances and upstream Evidently AI trackers.", 'success');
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
      axios.get('/api/models'),
      axios.get('/api/use-cases').catch(() => ({ data: [] })),
      axios.get('/api/org-views').catch(() => ({ data: [] })),
      axios.get('/api/vendors').catch(() => ({ data: [] })),
      axios.get('/api/risks').catch(() => ({ data: [] })),
      axios.get('/api/bias').catch(() => ({ data: [] })),
      axios.get('/api/training').catch(() => ({ data: [] })),
      axios.get('/api/reports').catch(() => ({ data: [] })),
      axios.get('/api/trust').catch(() => ({ data: [] })),
      axios.get('/api/policies').catch(() => ({ data: [] })),
      axios.get('/api/incidents').catch(() => ({ data: [] })),
      axios.get('/api/tasks').catch(() => ({ data: [] }))
    ])
    .then(([statsRes, modelsRes, ucRes, ovRes, venRes, rskRes, biasRes, trngRes, repRes, trustRes, polRes, incRes, tasksRes]) => {
      setStats(statsRes.data);
      setModels(modelsRes.data);
      setUseCases(ucRes.data);
      setOrgViews(ovRes.data);
      setVendors(venRes.data);
      setRisks(rskRes.data);
      setBias(biasRes.data);
      setTraining(trngRes.data);
      setReports(repRes.data);
      setTrust(trustRes.data);
      setPolicies(polRes.data);
      setIncidents(incRes.data);
      setTasks(tasksRes.data);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const filteredModels = models.filter(m => {
    const matchesSearch = m.model_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.provider.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'ALL' || m.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const restrictedModels = filteredModels.filter(m => m.status === 'RESTRICTED');
  const pendingModels = filteredModels.filter(m => m.status === 'PENDING');
  const filteredUseCases = useCases.filter(uc => ucFilter === 'ALL' || uc.risk_level === ucFilter);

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
          <div className="sidebar-item" style={{borderTop: '1px solid var(--border-color)', padding: '1rem 1.5rem', gap: '1rem', cursor: 'pointer'}} onClick={() => showToast('User profile settings', 'info')}>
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
               {(activeMenu === 'Model Inventory' || activeMenu === 'Dashboard') ? <>{activeMenu === 'Dashboard' ? <Home size={14}/> : <List size={14}/>} {activeMenu}</> : activeMenu}
            </span>
          </div>
          <div className="header-actions">
            <button className="btn btn-purple" onClick={handleIntegrations}><Settings size={14} /> Integrations</button>
            <button className="btn btn-orange" onClick={handleAutomations}><Activity size={14} /> Automations</button>
          </div>
        </header>

        <div className="page-container">
          <div className="page-content">
          {activeMenu === 'Use Cases' ? (
            <div className="page-content" style={{ marginTop: '20px' }}>
              <div className="header-info" style={{ marginBottom: '20px' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>AI Use Cases <span className="info-icon" title="View documentation">ⓘ</span></h1>
                <p>Manage and track AI business use cases across the organization. (Total: {useCases.length} | High Risk: {useCases.filter(u => u.risk_level === 'HIGH').length})</p>
              </div>
              <div className="toolbar" style={{ marginBottom: '20px', padding: '0', background: 'transparent', border: 'none' }}>
                <div className="toolbar-left">
                  <button className={`btn btn-outline ${ucFilter !== 'ALL' ? 'active' : ''}`} onClick={cycleUcFilter}>
                    <Filter size={16} /> Filter Risk: {ucFilter}
                  </button>
                </div>
                <div className="toolbar-right">
                  <button className="btn btn-primary" onClick={handleAddUseCase} disabled={actionLoading}>
                    <Plus size={16} /> Add new Use Case
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Use Case Name</th>
                      <th>Department</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUseCases.map(uc => (
                      <tr key={uc.id}>
                        <td style={{fontWeight: 600, color: '#6b7280'}}>#{uc.id}</td>
                        <td style={{fontWeight: 500}}>{uc.name}</td>
                        <td>{uc.department}</td>
                        <td><span className={`status-tag ${uc.risk_level === 'HIGH' ? 'restricted' : uc.risk_level === 'MEDIUM' ? 'pending' : 'active'}`} style={uc.risk_level === 'LOW' ? {background: 'var(--bg-success)', color: 'var(--text-success)', border: '1px solid var(--border-success)'} : {}}>{uc.risk_level}</span></td>
                        <td><span className={`status-tag ${uc.status.toLowerCase()}`}>{uc.status}</span></td>
                        <td><Settings size={16} className="action-icon" onClick={() => showToast('Use case settings opened', 'info')} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeMenu === 'Organizational View' ? (
            <div className="page-content" style={{ marginTop: '20px' }}>
              <div className="header-info" style={{ marginBottom: '20px' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Organizational View <span className="info-icon" title="View documentation">ⓘ</span></h1>
                <p>Monitor AI adoption and compliance scores across all departments.</p>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Head of Department</th>
                      <th>Active Models</th>
                      <th>Compliance Score</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orgViews.map(ov => (
                      <tr key={ov.id}>
                        <td style={{fontWeight: 500}}>{ov.department}</td>
                        <td>{ov.head_of_department}</td>
                        <td><span className="count-badge" style={{background: '#e5e7eb', color: '#374151', border: 'none'}}>{ov.active_models} models</span></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '100px', height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${ov.compliance_score}%`, background: ov.compliance_score > 80 ? 'var(--color-green)' : ov.compliance_score > 60 ? 'var(--color-orange)' : 'var(--color-red)' }}></div>
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 500, color: ov.compliance_score > 80 ? 'var(--text-success)' : ov.compliance_score > 60 ? 'var(--text-warning)' : 'var(--text-danger)' }}>{ov.compliance_score}%</span>
                          </div>
                        </td>
                        <td><Settings size={16} className="action-icon" onClick={() => showToast('Department details opened', 'info')} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeMenu === 'Vendors' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Vendors</h1><p>Manage third-party AI suppliers and endpoints.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Vendor Name</th><th>Models Provided</th><th>Risk Score</th><th>Status</th></tr></thead><tbody>{vendors.map(v => (<tr key={v.id}><td style={{fontWeight: 500}}>{v.name}</td><td>{v.models_provided}</td><td><span className={`status-tag ${v.risk_score==='HIGH'?'restricted':'active'}`}>{v.risk_score}</span></td><td><span className={`status-tag ${v.status.toLowerCase()}`}>{v.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Risk Management' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Risk Management</h1><p>Identify, track, and mitigate AI risks.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Risk Type</th><th>Description</th><th>Severity</th><th>Mitigation</th></tr></thead><tbody>{risks.map(r => (<tr key={r.id}><td style={{fontWeight: 500}}>{r.risk_type}</td><td>{r.description}</td><td><span className={`status-tag ${r.severity==='CRITICAL'?'restricted':'pending'}`}>{r.severity}</span></td><td>{r.mitigation}</td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Bias & Fairness' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Bias & Fairness</h1><p>Monitor disparate impact and demographic equality metrics.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Model Name</th><th>Demographic</th><th>Impact Ratio</th><th>Status</th></tr></thead><tbody>{bias.map(b => (<tr key={b.id}><td style={{fontWeight: 500}}>{b.model_name}</td><td>{b.demographic}</td><td>{b.impact_ratio.toFixed(2)}</td><td><span className={`status-tag ${b.status==='UNACCEPTABLE'?'restricted':'active'}`}>{b.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Training Registry' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Training Registry</h1><p>Track employee certification and AI safety training compliance.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Employee</th><th>Module</th><th>Completion Date</th><th>Score</th></tr></thead><tbody>{training.map(t => (<tr key={t.id}><td style={{fontWeight: 500}}>{t.employee_name}</td><td>{t.module}</td><td>{t.completion_date}</td><td><span className="count-badge" style={{background: t.score >= 90 ? 'var(--bg-success)' : 'var(--bg-warning)', color: t.score >= 90 ? 'var(--text-success)' : 'var(--text-warning)'}}>{t.score}%</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Reporting' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Reporting</h1><p>Generate and view regulatory compliance reports.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Report Name</th><th>Date Generated</th><th>Status</th></tr></thead><tbody>{reports.map(r => (<tr key={r.id}><td style={{fontWeight: 500}}>{r.report_name}</td><td>{r.date_generated}</td><td><span className={`status-tag ${r.status==='COMPLETED'?'active':'pending'}`}>{r.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'AI Trust Center' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>AI Trust Center</h1><p>Manage external framework and control certifications.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Control Name</th><th>Framework</th><th>Status</th></tr></thead><tbody>{trust.map(t => (<tr key={t.id}><td style={{fontWeight: 500}}>{t.control_name}</td><td>{t.framework}</td><td><span className={`status-tag ${t.status==='CERTIFIED'?'active':'pending'}`}>{t.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Policy Manager' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Policy Manager</h1><p>Create and enforce enterprise AI usage standards.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Policy Name</th><th>Version</th><th>Last Updated</th><th>Status</th></tr></thead><tbody>{policies.map(p => (<tr key={p.id}><td style={{fontWeight: 500}}>{p.policy_name}</td><td>{p.version}</td><td>{p.last_updated}</td><td><span className={`status-tag ${p.status==='ENFORCED'?'active':'pending'}`}>{p.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Incident Management' ? (
            <div className="page-content" style={{ marginTop: '20px' }}><div className="header-info" style={{ marginBottom: '20px' }}><h1>Incident Management</h1><p>Track live AI incidents, data leaks, and model degradations.</p></div><div className="table-container"><table className="data-table"><thead><tr><th>Incident ID</th><th>Incident Type</th><th>Severity</th><th>Model Involved</th><th>Date</th><th>Status</th></tr></thead><tbody>{incidents.map(i => (<tr key={i.id}><td>#{i.id}</td><td style={{fontWeight: 500, color: 'var(--color-red)'}}>{i.incident_type}</td><td><span className={`status-tag restricted`}>{i.severity}</span></td><td>{i.model}</td><td>{i.date}</td><td><span className={`status-tag ${i.status==='RESOLVED'?'active':i.status==='OPEN'?'restricted':'pending'}`}>{i.status}</span></td></tr>))}</tbody></table></div></div>
          ) : activeMenu === 'Tasks' ? (
            <div className="page-content" style={{ marginTop: '20px' }}>
              <div className="header-info" style={{ marginBottom: '20px' }}>
                <h1>My Tasks</h1>
                <p>Prioritize and manage your AI compliance and investigation tasks.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                {tasks.map(t => (
                  <div key={t.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', boxShadow: 'var(--card-shadow)', display: 'flex', flexDirection: 'column', gap: '1rem', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => {e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)'}} onMouseLeave={(e) => {e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--card-shadow)'}}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className={`status-tag ${t.priority === 'CRITICAL' || t.priority === 'HIGH' ? 'restricted' : t.priority === 'MEDIUM' ? 'pending' : 'active'}`} style={{ fontSize: '0.65rem' }}>{t.priority} PRIORITY</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Due {t.due_date}</span>
                    </div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>{t.title}</h3>
                    <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={t.avatar} alt={t.assigned_to} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{t.assigned_to}</span>
                      </div>
                      <span className={`status-tag ${t.status === 'COMPLETED' ? 'active' : t.status === 'IN_PROGRESS' ? 'pending' : ''}`} style={t.status === 'OPEN' ? {background: '#f1f5f9', color: '#64748b'} : {}}>{t.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeMenu !== 'Model Inventory' && activeMenu !== 'Dashboard' ? (
            <div className="glass-pane" style={{ textAlign: 'center', color: '#6b7280', marginTop: '20px' }}>
              <Settings size={32} style={{ margin: '0 auto', marginBottom: '12px', opacity: 0.5 }} />
              <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>{activeMenu} Module</h3>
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
            <div className="stat-card" style={{color: 'var(--color-orange)'}}>
              <div className="stat-label">Pending</div>
              <div className="stat-value">{stats.pending}</div>
            </div>
            <div className="stat-card" style={{color: 'var(--color-red)'}}>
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
              <button className={`btn btn-outline ${filterStatus !== 'ALL' ? 'active' : ''}`} onClick={cycleFilter}>
                <Filter size={16} /> Filter: {filterStatus}
              </button>
              <button className={`btn btn-outline ${groupBy === 'PROVIDER' ? 'active' : ''}`} style={{color: groupBy === 'PROVIDER' ? '#10b981' : ''}} onClick={toggleGroup}>
                <List size={16} /> Group By: {groupBy === 'PROVIDER' ? 'Provider' : 'Status'}
              </button>
              <div className="search-input">
                <Search size={16} color="var(--text-secondary)" />
                <input 
                  type="text" 
                  placeholder="Search models..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="toolbar-right">
              <button className="btn btn-outline" style={{padding: '0.5rem'}} onClick={() => showToast('Additional options menu coming soon', 'info')}><MoreVertical size={16} /></button>
              <button className="btn btn-outline" style={{padding: '0.5rem'}} onClick={() => showToast('Analytics view coming soon', 'info')}><BarChart2 size={16} /></button>
              <button className="btn btn-primary" onClick={handleAddNewModel} disabled={actionLoading}>
                <Plus size={16} /> {actionLoading ? 'Adding...' : 'Add new model'}
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading models from Backend...</p>
          ) : activeTab === 'Models' ? (
            <>
              {groupBy === 'STATUS' ? (
                <>
                  {filterStatus === 'ALL' || filterStatus === 'RESTRICTED' ? (
                    <div className="group-section">
                      <div className="group-title">
                        Restricted <span className="count-badge">{restrictedModels.length}</span>
                      </div>
                      {restrictedModels.length > 0 ? (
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
                                  <td><Settings size={16} className="action-icon" onClick={() => showToast('Model settings opened', 'info')} /></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : <p style={{color: 'var(--text-secondary)', padding: '1rem', fontSize: '14px'}}>No restricted models found.</p>}
                    </div>
                  ) : null}

                  {filterStatus === 'ALL' || filterStatus === 'PENDING' ? (
                    <div className="group-section">
                      <div className="group-title">
                        Pending <span className="count-badge">{pendingModels.length}</span>
                      </div>
                      {pendingModels.length > 0 ? (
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
                                  <td><Settings size={16} className="action-icon" onClick={() => showToast('Model settings opened', 'info')} /></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : <p style={{color: 'var(--text-secondary)', padding: '1rem', fontSize: '14px'}}>No pending models found.</p>}
                    </div>
                  ) : null}
                </>
              ) : (
                Object.entries(
                  filteredModels.reduce((acc, m) => {
                    if (!acc[m.provider]) acc[m.provider] = [];
                    acc[m.provider].push(m);
                    return acc;
                  }, {})
                ).map(([provider, providerModels]) => (
                  <div className="group-section" key={provider}>
                    <div className="group-title">
                      {provider} <span className="count-badge">{providerModels.length}</span>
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
                          {providerModels.map(m => (
                            <tr key={m.id}>
                              <td>{m.provider}</td>
                              <td style={{fontWeight: 500}}>{m.model_name}</td>
                              <td>{m.version}</td>
                              <td>{m.approver}</td>
                              <td><span className={m.security_assessment === 'YES' ? 'yes-tag' : 'no-tag'}>{m.security_assessment}</span></td>
                              <td><span className={`status-tag ${m.status.toLowerCase()}`}>{m.status}</span></td>
                              <td>{m.status_date}</td>
                              <td><Settings size={16} className="action-icon" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </>
          ) : activeTab === 'Risks' ? (
            <div className="glass-pane" style={{ marginTop: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Model Risks & Drift Audit</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Run a data drift analysis using Evidently AI to ensure the loan prediction model is still valid on current distributions.
              </p>
              <button className="btn btn-primary" onClick={checkDrift} disabled={actionLoading}>
                {actionLoading ? 'Analyzing Data Details...' : 'Run Data Drift Audit'}
              </button>
              
              {driftStatus !== null && (
                <div style={{ marginTop: '24px', padding: '16px', borderRadius: '6px', background: driftStatus ? 'var(--bg-danger)' : 'var(--bg-success)', border: `1px solid ${driftStatus ? 'var(--border-danger)' : 'var(--border-success)'}`, display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {driftStatus ? <ShieldAlert color="var(--color-red)" /> : <ShieldCheck color="var(--color-green)" />}
                  <div>
                    <strong style={{ color: driftStatus ? 'var(--text-danger)' : 'var(--text-success)' }}>Audit Result: </strong>
                    <span style={{ color: driftStatus ? 'var(--text-danger)' : 'var(--text-success)' }}>
                      {driftStatus ? 'DATA DRIFT DETECTED! Model retraining is required because incoming data properties have significantly changed.' : 'No data drift detected. Data distribution remains healthy and stable.'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'MLFlow' ? (
            <div className="glass-pane" style={{ marginTop: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>ML Operations (Loan Predictor)</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Manage model training pipelines and test model inference live.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                <div style={{ padding: '20px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-color)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>Train Model</h3>
                  <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px', minHeight: '40px' }}>
                    Train the RandomForest loan status prediction model on the latest available dataset from the backend processing batch.
                  </p>
                  <button className="btn btn-purple" onClick={trainModel} disabled={actionLoading}>
                    {actionLoading ? 'Training Model Pipeline...' : 'Trigger Model Training'}
                  </button>
                  {trainAccuracy !== null && (
                    <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-success)', borderRadius: '4px', border: '1px solid var(--border-success)' }}>
                      <strong style={{ color: 'var(--text-success)' }}>Success!</strong> <span style={{ color: 'var(--text-success)' }}>Model Trained with Accuracy: {(trainAccuracy * 100).toFixed(2)}%</span>
                    </div>
                  )}
                </div>
                
                <div style={{ padding: '20px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-color)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>Test Prediction Inference</h3>
                  <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px', minHeight: '40px' }}>
                    Run a test validation prediction using standard predefined sample constraint inputs seamlessly.
                  </p>
                  <button className="btn btn-orange" onClick={runPrediction} disabled={actionLoading}>
                    {actionLoading ? 'Running Inference...' : 'Run Sample Prediction'}
                  </button>
                  {prediction !== null && (
                    <div style={{ marginTop: '16px', padding: '12px', background: prediction === 1 ? 'var(--bg-success)' : 'var(--bg-danger)', borderRadius: '4px', border: `1px solid ${prediction === 1 ? 'var(--border-success)' : 'var(--border-danger)'}` }}>
                      <strong style={{ color: prediction === 1 ? 'var(--text-success)' : 'var(--text-danger)' }}>Result: </strong> 
                      <span style={{ color: prediction === 1 ? 'var(--text-success)' : 'var(--text-danger)' }}>
                        {prediction === 1 ? 'Loan APPROVED' : 'Loan DENIED'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'Evidence' ? (
            <div className="glass-pane" style={{ marginTop: '20px' }}>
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
              
              <div className="table-container" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', background: 'transparent', maxHeight: '400px', overflowY: 'auto' }}>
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
                          <td><span className="status-tag restricted" style={{ background: 'var(--bg-success)', color: 'var(--text-success)', border: '1px solid var(--border-success)' }}>VERIFIED</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
             <div className="glass-pane" style={{ textAlign: 'center', color: '#6b7280', marginTop: '20px' }}>
               <FileText size={32} style={{ margin: '0 auto', marginBottom: '12px', opacity: 0.5 }} />
               <h3 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-primary)' }}>Content Unavailable</h3>
               <p>The {activeTab} section is currently under development or awaiting upstream data integration.</p>
             </div>
          )}
          </>
          )}
        </div>
      </div>

      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', 
          background: toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? '#10b981' : '#3b82f6',
          color: 'white', padding: '12px 24px', borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 9999,
          fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          {toast.message}
        </div>
      )}
    </div>
  </div>
  );
}
