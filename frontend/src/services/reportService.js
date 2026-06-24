import { supabase } from './supabase';

const mapReport = (data, verifications = []) => {
  if (!data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    userName: data.user_name,
    imageUrl: data.image_url,
    imagePath: data.image_path,
    category: data.category,
    severity: data.severity,
    description: data.description,
    recommendedDepartment: data.recommended_department,
    citizenSafetyTip: data.citizen_safety_tip,
    latitude: data.latitude,
    longitude: data.longitude,
    address: data.address,
    status: data.status,
    upvotes: data.upvotes,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    verifiedBy: verifications.map(v => v.user_id)
  };
};

class ReportService {
  async uploadIssueImage(file, userId) {
    if (!file) return null;
    const path = `reports/${userId}/${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from('issue-images')
      .upload(path, file);
      
    if (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
    
    const { data: publicData } = supabase.storage
      .from('issue-images')
      .getPublicUrl(path);
      
    return { url: publicData.publicUrl, path };
  }

  async createReport(reportData, imageFile, currentUser) {
    let imageUrl = '';
    let imagePath = '';
    
    if (imageFile) {
      const uploadResult = await this.uploadIssueImage(imageFile, currentUser.id);
      if (uploadResult) {
        imageUrl = uploadResult.url;
        imagePath = uploadResult.path;
      }
    }

    const { data, error } = await supabase
      .from('reports')
      .insert([
        {
          user_id: currentUser.id,
          user_name: reportData.userName || currentUser.user_metadata?.name || 'Citizen',
          image_url: imageUrl,
          image_path: imagePath,
          category: reportData.category,
          severity: reportData.severity,
          description: reportData.description,
          recommended_department: reportData.recommendedDepartment,
          citizen_safety_tip: reportData.citizenSafetyTip,
          latitude: reportData.latitude,
          longitude: reportData.longitude,
          address: reportData.address,
          status: 'Reported',
          upvotes: 0
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return mapReport(data);
  }

  async getAllReports() {
    const { data: reports, error } = await supabase
      .from('reports')
      .select('*, verifications(user_id)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return reports.map(r => mapReport(r, r.verifications));
  }

  async getReportsByUser(userId) {
    const { data: reports, error } = await supabase
      .from('reports')
      .select('*, verifications(user_id)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return reports.map(r => mapReport(r, r.verifications));
  }

  async getReportById(reportId) {
    const { data, error } = await supabase
      .from('reports')
      .select('*, verifications(user_id)')
      .eq('id', reportId)
      .single();

    if (error) return null;
    return mapReport(data, data.verifications);
  }

  async updateReportStatus(reportId, status, adminUserId, note = '') {
    const { error: updateError } = await supabase
      .from('reports')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', reportId);

    if (updateError) throw updateError;

    const { error: historyError } = await supabase
      .from('status_history')
      .insert([
        {
          report_id: reportId,
          status,
          note,
          updated_by: adminUserId
        }
      ]);

    if (historyError) throw historyError;
  }

  async verifyReport(reportId, userId) {
    // Check if already verified
    const { data: existing } = await supabase
      .from('verifications')
      .select('id')
      .eq('report_id', reportId)
      .eq('user_id', userId)
      .single();

    if (existing) {
      return { success: false, message: "You already verified this report" };
    }

    // Insert verification
    const { error: verifyError } = await supabase
      .from('verifications')
      .insert([{ report_id: reportId, user_id: userId }]);

    if (verifyError) throw verifyError;

    // Get current report
    const { data: report } = await supabase
      .from('reports')
      .select('upvotes, status')
      .eq('id', reportId)
      .single();

    let newUpvotes = (report.upvotes || 0) + 1;
    let newStatus = report.status;

    if (newUpvotes >= 3 && report.status === 'Reported') {
      newStatus = 'Verified';
    }

    const { data: updatedReport, error: updateError } = await supabase
      .from('reports')
      .update({ upvotes: newUpvotes, status: newStatus })
      .eq('id', reportId)
      .select('*, verifications(user_id)')
      .single();

    if (updateError) throw updateError;
    return { success: true, report: mapReport(updatedReport, updatedReport.verifications) };
  }
  
  // Backwards compatibility for UI code
  async upvoteReport(reportId, userId) {
    return this.verifyReport(reportId, userId);
  }

  async getStatusHistory(reportId) {
    const { data, error } = await supabase
      .from('status_history')
      .select('*')
      .eq('report_id', reportId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  }

  async getDashboardStats() {
    const { data: reports, error } = await supabase
      .from('reports')
      .select('status, severity');

    if (error) throw error;

    const stats = {
      totalReports: reports.length,
      reportedCount: reports.filter(r => r.status === 'Reported').length,
      verifiedCount: reports.filter(r => r.status === 'Verified').length,
      inProgressCount: reports.filter(r => r.status === 'In Progress').length,
      resolvedCount: reports.filter(r => r.status === 'Resolved').length,
      rejectedCount: reports.filter(r => r.status === 'Rejected').length,
      criticalCount: reports.filter(r => r.severity === 'Critical').length
    };

    return stats;
  }
}

export const reportService = new ReportService();
