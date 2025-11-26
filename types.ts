
export interface Partner {
  id: string;
  name: string;
  logo_url: string;
  description: string;
  contact_email: string;
  website?: string;
  phone?: string;
}

export interface ProjectInputs {
  project_meta: {
    project_name: string;
    site_address: string;
    customer_company: string;
    customer_contact_name: string;
    expected_installation_date: string;
    business_sector?: string;
    floor_area_m2?: number;
  };
  technical_inputs: {
    system_kwp: number;
    gen_year1_kwh: number;
    self_consumption_rate: number;
    ppa_term_years: number;
    ppa_price_escalation: number;
    battery_storage_kwh?: number; 
    roof_area_m2?: number;
    equipment_quality?: 'Standard' | 'Premium';
  };
  tariff_inputs: {
    grid_rate_year1: number;
    grid_rate_escalation: number;
  };
  cost_inputs: {
    capex: number;
    o_and_m_year1: number;
    o_and_m_escalation: number;
    grant_recipient: 'Financier' | 'Customer';
  };
  documents: {
    financial_accounts: string | null; 
    consumption_bill: string | null;
    credit_check_ref?: string | null;
    pv_sol_report?: string | null;
  };
  pv_sol_data?: {
    module_type?: string;
    inverter_type?: string;
    battery_type?: string;
    roof_image_url?: string;
    layout_image_url?: string;
    azimuth?: number;
    inclination?: number;
  };
  config: {
    country: string;
    currency_symbol?: string;
    proposal_tone?: 'Financial' | 'ESG' | 'Technical';
    financing_rate?: number;
    financing_term?: number;
  };
  autofilledFields: string[]; 
}

export interface UnleveredCashflowRow {
  year: number;
  gen_kwh: number;
  ppa_price: number;
  revenue_ppa: number;    
  revenue_export: number; 
  revenue: number;        
  costs: number;
  cf_unlevered: number;
  financing_payment?: number;
}

export interface PostFinanceCashflowRow {
  year: number;
  revenue_post: number;
  costs_post: number;
  cf_post: number;
}

export interface CustomerSavingsRow {
  year: number;
  grid_price: number;
  ppa_price: number;
  self_consumed_kwh: number;
  annual_saving: number;
  cumulative_saving: number;
}

export interface SolViewData {
    daily_profile: { hour: string; solar: number; load: number }[];
    monthly_pr: { month: string; pr: number }[];
    alerts: { date: string; type: string; status: string; savings: number }[];
    grid_uptime: number;
}

export interface SimulationResult {
  status: 'ok' | 'not_financeable';
  inputs: ProjectInputs; 
  metrics?: {
    ppa_required_year1: number;
    ppa_escalation: number;
    irr_unlevered: number;
    financing_amount: number;
    effective_capex: number;
    grant_amount: number;
    gross_capex: number; 
    npv_post: number;
    npv_post_per_kwp: number;
    deal_confidence_score: number;
    margin_profit?: number;
    savings_milestones?: {
        year1: number;
        year10: number;
        year25: number;
    }
  };
  arrays?: {
    cashflows_unlevered: UnleveredCashflowRow[];
    cashflows_post_finance: PostFinanceCashflowRow[];
    customer_savings: CustomerSavingsRow[];
  };
  solview_data?: SolViewData;
  summaries?: {
    summary_for_installer: string[];
    summary_for_funder: string[];
    proposal_text_for_customer: string;
  };
  errors?: {
    reason_codes: string[];
    human_readable_explanation: string;
  };
  sensitivities?: {
    capex_minus_10_percent: number;
    term_plus_5_years: number;
    yield_plus_10_percent: number;
  };
  risks?: string[];
}

export type ProjectStatus = 'Lead' | 'Pending' | 'Approved' | 'Declined' | 'Signed';

export interface Project {
  id: string;
  inputs: ProjectInputs;
  result: SimulationResult;
  status: ProjectStatus;
  source: 'Customer' | 'Partner';
  submittedAt: string;
  partnerId?: string;
  partnerBid?: PartnerBid;
  customerAuth?: {
      email: string;
      password: string;
      sharedAt: string;
  };
}

export type BusinessSector = 'Manufacturing' | 'Logistics' | 'Food & Beverage' | 'Agriculture' | 'Retail' | 'Healthcare' | 'Education' | 'Technology' | 'Hospitality' | 'Public Sector' | 'Other';

export interface PartnerBid {
    partner_id: string;
    partner_name: string;
    capex_offered: number;
    timeline_weeks: number;
    submitted_at: Date;
}

export interface AnalysedLead {
    id: string;
    company_name: string;
    sector: BusinessSector;
    location: string;
    country: 'IE' | 'UK';
    system_kwp: number;
    annual_yield_kwh: number;
    self_consumption: number;
    ai_recommended_capex: number;
    status: 'Open' | 'Closed' | 'Awarded';
    created_at: Date;
    expires_at: Date;
    bids?: PartnerBid[];
}

export interface MaintenanceEvent {
  id: string;
  date: string;
  title: string;
  type: 'Cleaning' | 'Inspection' | 'Repair' | 'Monitoring';
  status: 'Scheduled' | 'Completed' | 'Overdue';
  technician?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Viewer' | 'Editor';
  avatar: string;
  status: 'Active' | 'Invited';
}
