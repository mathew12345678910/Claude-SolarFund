import React, { useState, useRef, useEffect } from 'react';
import { ProjectInputs, SimulationResult, Project, ProjectStatus, Partner, TeamMember, AnalysedLead, BusinessSector } from './types';
import { solveForPPA } from './services/financialEngine';
import InputForm from './components/InputForm';
import ResultsDashboard from './components/ResultsDashboard';
import FunderDashboard from './components/FunderDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import LiveBids from './components/LiveBids';
import SolarAnalyser from './components/SolarAnalyser';
import { 
  Sun, ChevronRight, TrendingUp, Shield, Zap, ArrowRight, 
  Building2, Leaf, Activity, Users, Settings, X, Calculator,
  Briefcase, User, BarChart3, FileText, Menu
} from 'lucide-react';

// --- Mock Partners ---
const INITIAL_PARTNERS: Partner[] = [
    {
        id: 'p1',
        name: 'EverPower',
        logo_url: 'https://cdn-icons-png.flaticon.com/512/2933/2933116.png',
        description: 'Leading nationwide solar PV provider specializing in high-yield commercial installations.',
        contact_email: 'info@everpower.ie',
        website: 'https://everpower.ie',
        phone: '+353 1 234 5678'
    },
    {
        id: 'p2',
        name: 'VoltMaster Engineering',
        logo_url: 'https://cdn-icons-png.flaticon.com/512/2916/2916315.png',
        description: 'High-performance industrial solar arrays with engineering excellence.',
        contact_email: 'info@voltmaster.ie',
        website: 'https://voltmaster.ie'
    }
];

const MOCK_TEAM: TeamMember[] = [
    { id: '1', name: 'John Doe', email: 'john@solarfund.com', role: 'Admin', avatar: 'JD', status: 'Active' },
    { id: '2', name: 'Sarah Smith', email: 'sarah@solarfund.com', role: 'Editor', avatar: 'SS', status: 'Active' },
    { id: '3', name: 'Mike Jones', email: 'mike@external.com', role: 'Viewer', avatar: 'MJ', status: 'Invited' },
];

// Default Initial State
const DEFAULT_INPUTS: ProjectInputs = {
  project_meta: {
    project_name: "",
    site_address: "",
    customer_company: "",
    customer_contact_name: "",
    expected_installation_date: "2024-06-01"
  },
  technical_inputs: {
    system_kwp: 100,
    gen_year1_kwh: 95000,
    self_consumption_rate: 0.85,
    ppa_term_years: 20,
    ppa_price_escalation: 0.02,
    battery_storage_kwh: 0
  },
  tariff_inputs: {
    grid_rate_year1: 0.28,
    grid_rate_escalation: 0.03
  },
  cost_inputs: {
    capex: 75000, 
    o_and_m_year1: 1000, 
    o_and_m_escalation: 0.02, 
    grant_recipient: 'Financier' 
  },
  documents: {
    financial_accounts: null,
    consumption_bill: null
  },
  config: { country: "IE", financing_rate: 0.07, currency_symbol: '€' },
  autofilledFields: []
};

// --- Helper to Generate Mock Projects ---
const generateMockProjects = (): Project[] => {
  const projects: Project[] = [];
  
  const customerLeads = [
      { name: 'Global Logistics Hub', kwp: 2500, address: 'Dublin Airport Logistics Park, IE' },
      { name: 'Tech Park East', kwp: 1500, address: 'Little Island, Cork, IE' },
      { name: 'Precision Engineering', kwp: 1000, address: 'Parkmore West, Galway, IE' },
      { name: 'Pure Water', kwp: 1100, address: 'Wexford, IE' },
      { name: 'Rapid Print', kwp: 60, address: 'Athlone, IE' },
      { name: 'GreenHouse Growers', kwp: 450, address: 'Meath, IE' },
      { name: 'DairyGold Co-op', kwp: 2200, address: 'Cork, IE' },
      { name: 'Swift Logistics', kwp: 850, address: 'Swords, IE' },
      { name: 'Metro Data', kwp: 3200, address: 'Clondalkin, IE' },
      { name: 'Seaside Resorts', kwp: 350, address: 'Kerry, IE' },
      { name: 'BioPharma Cork', kwp: 5000, address: 'Ringaskiddy, IE' },
      { name: 'ColdStore Sol', kwp: 1500, address: 'Monaghan, IE' },
  ];

  const activeCustomerProjects = [
      { name: 'Oceana Trawlers', kwp: 450, status: 'Approved', address: 'Killybegs, Donegal, IE' },
      { name: 'Midwest Logistics', kwp: 1200, status: 'Signed', address: 'Limerick, IE' },
      { name: 'Grafton Hotel Group', kwp: 180, status: 'Approved', address: 'Dublin 2, IE' },
      { name: 'Kerry Dairy Co-op', kwp: 3500, status: 'Signed', address: 'Listowel, Kerry, IE' },
      { name: 'Atlantic Cold Store', kwp: 850, status: 'Approved', address: 'Galway, IE' },
  ];

  const partnerProjects = [
      { name: 'HyperScale Data Center', kwp: 3000, status: 'Signed', address: 'Grange Castle, Dublin, IE' },
      { name: 'City University', kwp: 1200, status: 'Approved', address: 'Manchester, UK' },
      { name: 'Regional Hospital', kwp: 800, status: 'Approved', address: 'Limerick, IE' },
      { name: 'Apex Logistics', kwp: 450, status: 'Approved', address: 'Dublin, IE' },
      { name: 'BlueSky Pharma', kwp: 1200, status: 'Signed', address: 'Cork, IE' },
      { name: 'Titan Mfg', kwp: 2100, status: 'Approved', address: 'Limerick, IE' },
      { name: 'EcoFoods HQ', kwp: 320, status: 'Approved', address: 'Waterford, IE' },
      { name: 'TechHub London', kwp: 150, status: 'Signed', address: 'London, UK' },
      { name: 'Westside Mall', kwp: 600, status: 'Approved', address: 'Bristol, UK' },
      { name: 'PaperMill Inc', kwp: 1800, status: 'Signed', address: 'Kent, UK' },
  ];

  customerLeads.forEach((s, i) => {
      const capex = s.kwp * 850; 
      const inputs: ProjectInputs = {
          ...DEFAULT_INPUTS,
          project_meta: { ...DEFAULT_INPUTS.project_meta, customer_company: s.name, site_address: s.address, project_name: `${s.name} Solar` },
          technical_inputs: { ...DEFAULT_INPUTS.technical_inputs, system_kwp: s.kwp, gen_year1_kwh: s.kwp * 950 },
          cost_inputs: { ...DEFAULT_INPUTS.cost_inputs, capex: capex },
          config: { ...DEFAULT_INPUTS.config, currency_symbol: s.address.includes('UK') ? '£' : '€', country: s.address.includes('UK') ? 'UK' : 'IE' }
      };
      projects.push({
          id: `lead_${i}_${Date.now()}`,
          inputs,
          result: solveForPPA(inputs),
          status: 'Lead',
          source: 'Customer',
          submittedAt: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
      });
  });

  activeCustomerProjects.forEach((s, i) => {
      const capex = s.kwp * 850;
      const inputs: ProjectInputs = {
          ...DEFAULT_INPUTS,
          project_meta: { ...DEFAULT_INPUTS.project_meta, customer_company: s.name, site_address: s.address, project_name: `${s.name} Solar` },
          technical_inputs: { ...DEFAULT_INPUTS.technical_inputs, system_kwp: s.kwp, gen_year1_kwh: s.kwp * 950 },
          cost_inputs: { ...DEFAULT_INPUTS.cost_inputs, capex: capex },
          config: { ...DEFAULT_INPUTS.config, currency_symbol: s.address.includes('UK') ? '£' : '€', country: s.address.includes('UK') ? 'UK' : 'IE' }
      };
      projects.push({
          id: `active_cust_${i}_${Date.now()}`,
          inputs,
          result: solveForPPA(inputs),
          status: s.status as ProjectStatus,
          source: 'Customer',
          submittedAt: new Date(Date.now() - Math.random() * 86400000 * 60).toISOString(),
      });
  });

  partnerProjects.forEach((s, i) => {
      const capex = s.kwp * 750; 
      const inputs: ProjectInputs = {
          ...DEFAULT_INPUTS,
          project_meta: { ...DEFAULT_INPUTS.project_meta, customer_company: s.name, site_address: s.address, project_name: `${s.name} PV` },
          technical_inputs: { ...DEFAULT_INPUTS.technical_inputs, system_kwp: s.kwp, gen_year1_kwh: s.kwp * 950 },
          cost_inputs: { ...DEFAULT_INPUTS.cost_inputs, capex: capex },
          config: { ...DEFAULT_INPUTS.config, currency_symbol: s.address.includes('UK') ? '£' : '€', country: s.address.includes('UK') ? 'UK' : 'IE' }
      };
      projects.push({
          id: `partner_${i}_${Date.now()}`,
          inputs,
          result: solveForPPA(inputs),
          status: s.status as ProjectStatus,
          source: 'Partner',
          partnerId: 'p1',
          submittedAt: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(),
      });
  });

  return projects;
};

const MOCK_PROJECTS: Project[] = generateMockProjects();

// --- Generate Mock Leads for Live Bids ---
const generateMockLeads = (): AnalysedLead[] => {
  const sectors: BusinessSector[] = ['Manufacturing', 'Logistics', 'Food & Beverage', 'Healthcare', 'Technology', 'Agriculture'];
  const locations = [
    { name: 'Dublin, IE', country: 'IE' },
    { name: 'Cork, IE', country: 'IE' },
    { name: 'Galway, IE', country: 'IE' },
    { name: 'London, UK', country: 'UK' },
    { name: 'Manchester, UK', country: 'UK' },
    { name: 'Birmingham, UK', country: 'UK' },
  ];
  const companies = [
    'Precision Components Ltd', 'Atlantic Cold Storage', 'TechHub Innovation', 
    'GreenField Farms', 'Metro Distribution', 'BioPharma Solutions',
    'EcoPackaging Co', 'DataStream Systems', 'Fresh Foods Ireland'
  ];

  return Array.from({ length: 8 }, (_, i) => {
    const loc = locations[Math.floor(Math.random() * locations.length)];
    const systemKwp = Math.round((200 + Math.random() * 2000) / 50) * 50;
    const hoursUntilExpiry = 2 + Math.random() * 46;
    
    return {
      id: `lead_${i}_${Date.now()}`,
      company_name: companies[i % companies.length],
      sector: sectors[Math.floor(Math.random() * sectors.length)],
      location: loc.name,
      country: loc.country as 'IE' | 'UK',
      system_kwp: systemKwp,
      annual_yield_kwh: systemKwp * 950,
      self_consumption: 0.75 + Math.random() * 0.2,
      ai_recommended_capex: systemKwp * (loc.country === 'UK' ? 650 : 750),
      status: 'Open' as const,
      created_at: new Date(Date.now() - Math.random() * 86400000 * 3),
      expires_at: new Date(Date.now() + hoursUntilExpiry * 3600000),
      bids: Math.random() > 0.4 ? Array.from({ length: Math.floor(Math.random() * 3) }, () => ({
        partner_id: 'p1',
        partner_name: 'Other Partner',
        capex_offered: systemKwp * (600 + Math.random() * 200),
        timeline_weeks: 6 + Math.floor(Math.random() * 6),
        submitted_at: new Date()
      })) : []
    };
  });
};

// --- Brand Logo ---
const Logo = ({ variant = 'default' }: { variant?: 'default' | 'light' | 'dark' }) => (
  <div className="flex items-center gap-2.5 select-none cursor-pointer group">
    <div className="relative w-9 h-9">
      <div className="absolute inset-0 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg opacity-90 group-hover:opacity-100 transition-opacity" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Zap className="w-5 h-5 text-navy-950" strokeWidth={2.5} />
      </div>
    </div>
    <div className="flex flex-col">
      <span className={`text-lg font-semibold tracking-tight leading-none ${
        variant === 'light' ? 'text-white' : variant === 'dark' ? 'text-navy-900' : 'text-white'
      }`}>
        SolarFund
      </span>
      <span className={`text-[10px] font-medium tracking-widest uppercase ${
        variant === 'light' ? 'text-gold-400' : variant === 'dark' ? 'text-gold-600' : 'text-gold-400'
      }`}>
        Capital
      </span>
    </div>
  </div>
);

// --- Market Ticker ---
const MarketTicker = () => {
  const data = [
    { label: 'EURIBOR 12M', value: '3.42%', trend: 'up' },
    { label: 'SMP Avg', value: '€112/MWh', trend: 'down' },
    { label: 'Grid Inflation', value: '8.2% YoY', trend: 'up' },
    { label: 'Fund Capital', value: '€45M', trend: 'neutral' },
    { label: 'Projects YTD', value: '127', trend: 'up' },
    { label: 'Avg IRR', value: '14.2%', trend: 'up' },
  ];

  return (
    <div className="bg-navy-900/80 border-b border-white/5 h-10 flex items-center overflow-hidden">
      <div className="flex animate-ticker">
        {[...data, ...data].map((item, i) => (
          <div key={i} className="flex items-center gap-8 px-8 whitespace-nowrap">
            <span className="text-xs text-navy-400 font-medium">{item.label}</span>
            <span className={`text-xs font-semibold ${
              item.trend === 'up' ? 'text-mint-400' : item.trend === 'down' ? 'text-rose-400' : 'text-white'
            }`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Landing Page ---
const LandingPage = ({ onEnter, onLaunchAnalyser }: { 
  onEnter: (role: 'Installer' | 'Customer' | 'Admin') => void, 
  onLaunchAnalyser: () => void 
}) => (
  <div className="min-h-screen flex flex-col bg-navy-950 relative overflow-hidden">
    {/* Background Elements */}
    <div className="absolute inset-0 bg-gradient-to-b from-navy-900/50 via-transparent to-navy-950" />
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gold-500/5 rounded-full blur-[120px]" />
    <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-mint-500/5 rounded-full blur-[100px]" />
    
    <MarketTicker />
    
    {/* Navigation */}
    <nav className="relative z-10 container mx-auto px-6 py-6">
      <div className="flex items-center justify-between">
        <Logo variant="light" />
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onEnter('Admin')}
            className="px-4 py-2 text-sm font-medium text-navy-300 hover:text-white transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    </nav>

    {/* Hero Section */}
    <div className="relative z-10 flex-1 flex items-center">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 rounded-full bg-gold-500/10 border border-gold-500/20">
            <div className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-gold-400 tracking-wide">
              €45M Capital Ready to Deploy
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-normal text-white leading-[1.1] mb-6">
            Commercial Solar,
            <br />
            <span className="italic text-gold-400">Zero Capital Required</span>
          </h1>
          
          <p className="text-lg text-navy-300 max-w-xl mb-10 leading-relaxed">
            We fund, install, and manage commercial solar systems. Your business saves 
            from day one with no upfront investment.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <button 
              onClick={onLaunchAnalyser}
              className="group px-8 py-4 bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl transition-all flex items-center justify-center gap-3"
            >
              <Calculator className="w-5 h-5" />
              Get Instant Quote
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => onEnter('Installer')}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-medium rounded-xl border border-white/10 transition-all"
            >
              Partner Portal
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
            {[
              { value: '€125M', label: 'Capital Deployed' },
              { value: '340+', label: 'Projects Funded' },
              { value: '14.2%', label: 'Average IRR' },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-2xl md:text-3xl font-semibold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-navy-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Role Selection Cards */}
    <div className="relative z-10 container mx-auto px-6 pb-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { 
            role: 'Customer' as const, 
            icon: User, 
            title: 'Business Owner', 
            desc: 'Get a quote or view your proposals',
            color: 'from-blue-500/20 to-blue-600/10'
          },
          { 
            role: 'Installer' as const, 
            icon: Briefcase, 
            title: 'Installation Partner', 
            desc: 'Submit projects and bid on leads',
            color: 'from-mint-500/20 to-mint-600/10'
          },
          { 
            role: 'Admin' as const, 
            icon: Shield, 
            title: 'Fund Manager', 
            desc: 'Manage pipeline and deployments',
            color: 'from-gold-500/20 to-gold-600/10'
          },
        ].map((item) => (
          <button
            key={item.role}
            onClick={() => onEnter(item.role)}
            className={`group p-6 rounded-2xl bg-gradient-to-br ${item.color} border border-white/5 hover:border-white/20 transition-all text-left`}
          >
            <item.icon className="w-8 h-8 text-white/60 mb-4 group-hover:text-white transition-colors" />
            <h3 className="text-lg font-semibold text-white mb-1">{item.title}</h3>
            <p className="text-sm text-navy-300">{item.desc}</p>
          </button>
        ))}
      </div>
    </div>
  </div>
);

// --- Team Manager Modal ---
const TeamManager = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const [members, setMembers] = useState(MOCK_TEAM);
    const [newEmail, setNewEmail] = useState('');

    const handleInvite = () => {
        if(newEmail) {
            setMembers([...members, { 
                id: Date.now().toString(), name: 'Pending User', email: newEmail, role: 'Viewer', avatar: 'PU', status: 'Invited' 
            }]);
            setNewEmail('');
        }
    };

    if(!isOpen) return null;
    
    return (
        <div className="fixed inset-0 z-[80] bg-navy-950/80 backdrop-blur-sm flex items-center justify-center animate-fade-in p-4">
            <div className="bg-navy-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/10">
                <div className="p-5 border-b border-white/10 flex justify-between items-center">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-gold-400" /> Team Access
                    </h3>
                    <button onClick={onClose} className="text-navy-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-5">
                    <div className="flex gap-2 mb-6">
                        <input 
                            type="email" 
                            placeholder="colleague@email.com" 
                            className="flex-1 px-4 py-2.5 bg-navy-800 border border-white/10 rounded-lg text-sm text-white placeholder-navy-400 focus:outline-none focus:border-gold-500/50"
                            value={newEmail} 
                            onChange={e => setNewEmail(e.target.value)}
                        />
                        <button 
                            onClick={handleInvite} 
                            className="px-4 py-2.5 bg-gold-500 text-navy-950 text-sm font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                        >
                            Invite
                        </button>
                    </div>
                    <div className="space-y-2">
                        {members.map(m => (
                            <div key={m.id} className="flex items-center justify-between p-3 bg-navy-800/50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 bg-gold-500/20 text-gold-400 rounded-full flex items-center justify-center text-xs font-semibold">
                                        {m.avatar}
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-white">{m.name}</div>
                                        <div className="text-xs text-navy-400">{m.email}</div>
                                    </div>
                                </div>
                                <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${
                                    m.status === 'Active' 
                                        ? 'bg-mint-500/20 text-mint-400' 
                                        : 'bg-gold-500/20 text-gold-400'
                                }`}>
                                    {m.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Main App ---
const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'Landing' | 'Dashboard' | 'Analysis' | 'SolarAnalyser' | 'CustomerDashboard' | 'LiveBids'>('Landing');
  const [role, setRole] = useState<'Installer' | 'Admin' | 'Customer'>('Installer');
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [partners] = useState<Partner[]>(INITIAL_PARTNERS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeInputs, setActiveInputs] = useState<ProjectInputs>(DEFAULT_INPUTS);
  const [activeResult, setActiveResult] = useState<SimulationResult | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activePartner] = useState<Partner | undefined>(undefined);

  const [showTeam, setShowTeam] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);

  const handleEntry = (selectedRole: 'Installer' | 'Admin' | 'Customer') => {
      setRole(selectedRole);
      if (selectedRole === 'Admin') setViewMode('Dashboard');
      else if (selectedRole === 'Customer') setViewMode('CustomerDashboard');
      else setViewMode('Analysis');
  };

  const handleCalculate = () => {
    const res = solveForPPA(activeInputs);
    setActiveResult(res);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const handleSubmitApplication = () => {
    if (!activeResult) return;
    const newProject: Project = {
      id: `proj_${Date.now()}`,
      inputs: activeInputs,
      result: activeResult,
      status: 'Pending',
      source: role === 'Customer' ? 'Customer' : 'Partner',
      submittedAt: new Date().toISOString(),
      partnerId: activePartner?.id
    };
    setProjects([newProject, ...projects]);
    setActiveProjectId(newProject.id);
    alert("Application Submitted Successfully");
  };

  if(viewMode === 'Landing') {
    return <LandingPage onEnter={handleEntry} onLaunchAnalyser={() => setViewMode('SolarAnalyser')} />;
  }

  return (
    <div className="min-h-screen bg-navy-950">
      {role !== 'Customer' && <MarketTicker />}
      
      <TeamManager isOpen={showTeam} onClose={() => setShowTeam(false)} />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-navy-900/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div onClick={() => setViewMode('Landing')} className="cursor-pointer">
            <Logo variant="light" />
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center bg-navy-800/50 p-1 rounded-xl border border-white/5">
              {role === 'Customer' && (
                <button 
                  onClick={() => setViewMode('CustomerDashboard')} 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    viewMode === 'CustomerDashboard' 
                      ? 'bg-navy-700 text-white' 
                      : 'text-navy-300 hover:text-white'
                  }`}
                >
                  My Proposals
                </button>
              )}
              {role === 'Installer' && (
                <>
                  <button 
                    onClick={() => setViewMode('Analysis')} 
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'Analysis' 
                        ? 'bg-navy-700 text-white' 
                        : 'text-navy-300 hover:text-white'
                    }`}
                  >
                    New Proposal
                  </button>
                  <button 
                    onClick={() => setViewMode('LiveBids')} 
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'LiveBids' 
                        ? 'bg-gold-500/20 text-gold-400' 
                        : 'text-navy-300 hover:text-white'
                    }`}
                  >
                    Live Bids
                  </button>
                </>
              )}
              {role === 'Admin' && (
                <button 
                  onClick={() => setViewMode('Dashboard')} 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    viewMode === 'Dashboard' 
                      ? 'bg-navy-700 text-white' 
                      : 'text-navy-300 hover:text-white'
                  }`}
                >
                  Dashboard
                </button>
              )}
            </div>
            
            {role === 'Installer' && (
              <div className="flex items-center gap-1 ml-2">
                <button 
                  onClick={() => setShowTeam(true)} 
                  className="p-2.5 text-navy-400 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
                >
                  <Users className="w-4 h-4" />
                </button>
                <button className="p-2.5 text-navy-400 hover:text-white hover:bg-navy-800 rounded-lg transition-colors">
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-navy-400 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-navy-900 border-t border-white/5 p-4 animate-slide-down">
            <div className="flex flex-col gap-2">
              {role === 'Customer' && (
                <button 
                  onClick={() => { setViewMode('CustomerDashboard'); setMobileMenuOpen(false); }}
                  className="px-4 py-3 text-left text-sm font-medium text-white bg-navy-800 rounded-lg"
                >
                  My Proposals
                </button>
              )}
              {role === 'Installer' && (
                <>
                  <button 
                    onClick={() => { setViewMode('Analysis'); setMobileMenuOpen(false); }}
                    className="px-4 py-3 text-left text-sm font-medium text-white bg-navy-800 rounded-lg"
                  >
                    New Proposal
                  </button>
                  <button 
                    onClick={() => { setViewMode('LiveBids'); setMobileMenuOpen(false); }}
                    className="px-4 py-3 text-left text-sm font-medium text-white bg-navy-800 rounded-lg"
                  >
                    Live Bids
                  </button>
                </>
              )}
              {role === 'Admin' && (
                <button 
                  onClick={() => { setViewMode('Dashboard'); setMobileMenuOpen(false); }}
                  className="px-4 py-3 text-left text-sm font-medium text-white bg-navy-800 rounded-lg"
                >
                  Dashboard
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'SolarAnalyser' && (
          <SolarAnalyser onComplete={(inputs) => {
            const res = solveForPPA(inputs);
            setRole('Customer');
            setActiveInputs(inputs);
            setActiveResult(res);
            setViewMode('Analysis');
          }} />
        )}
        
        {viewMode === 'CustomerDashboard' && (
          <CustomerDashboard 
            projects={projects} 
            onSelect={(p) => {
              setActiveInputs(p.inputs); 
              setActiveResult(p.result); 
              setViewMode('Analysis');
            }} 
            onNewAnalysis={() => setViewMode('SolarAnalyser')} 
          />
        )}

        {viewMode === 'LiveBids' && (
          <LiveBids 
            leads={generateMockLeads()} 
            partners={partners}
            currentPartner={partners[0]}
            onBid={(leadId, bid) => console.log('Bid placed:', leadId, bid)}
          />
        )}

        {role === 'Admin' && viewMode === 'Dashboard' && (
          <FunderDashboard 
            projects={projects} 
            onSelectProject={(p) => {
              setActiveInputs(p.inputs); 
              setActiveResult(p.result); 
              setViewMode('Analysis');
            }} 
            onNewAnalysis={() => { 
              setViewMode('Analysis'); 
              setActiveResult(null); 
            }} 
          />
        )}

        {viewMode === 'Analysis' && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {role !== 'Customer' && (
                <div className="lg:col-span-4">
                  <InputForm 
                    inputs={activeInputs} 
                    setInputs={setActiveInputs} 
                    onCalculate={handleCalculate}
                    disabled={activeProjectId !== null} 
                    role={role} 
                    partners={partners}
                  />
                </div>
              )}
              <div ref={resultsRef} className={`${role === 'Customer' ? 'lg:col-span-12' : 'lg:col-span-8'} scroll-mt-24`}>
                {activeResult ? (
                  <ResultsDashboard 
                    result={activeResult} 
                    role={role} 
                    partner={activePartner}
                    onSubmit={handleSubmitApplication} 
                    projectStatus={activeProjectId ? projects.find(p => p.id === activeProjectId)?.status : undefined}
                  />
                ) : (
                  <div className="h-full min-h-[500px] flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-700 bg-navy-900/30">
                    <div className="w-20 h-20 bg-navy-800 rounded-2xl flex items-center justify-center mb-6">
                      <Zap className="w-10 h-10 text-gold-400/50" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Ready to Analyze</h3>
                    <p className="text-navy-400 text-sm">Configure your project parameters and generate a proposal</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
