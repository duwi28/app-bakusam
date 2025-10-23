import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MapPin,
  Phone,
  Mail,
  Star,
  MoreHorizontal,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Store,
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Map,
  Calendar,
  BarChart3
} from 'lucide-react';

interface Merchant {
  id: string;
  business_name: string;
  business_type: string;
  business_description: string;
  business_logo?: string;
  business_address: string;
  business_latitude?: number;
  business_longitude?: number;
  business_phone: string;
  business_email?: string;
  delivery_radius: number;
  delivery_fee: number;
  minimum_order: number;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  verification_status: 'unverified' | 'verified' | 'rejected';
  is_active: boolean;
  rating: number;
  total_orders: number;
  total_revenue: number;
  joined_at: string;
  users: {
    full_name: string;
    email: string;
    phone: string;
    avatar_url?: string;
  };
  categories: string[];
}

interface MerchantStatistics {
  totalMerchants: number;
  activeMerchants: number;
  pendingMerchants: number;
  suspendedMerchants: number;
  businessTypeDistribution: Array<{
    type: string;
    count: number;
  }>;
}

const MerchantManagement: React.FC = () => {
  const { t } = useTranslation();
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [statistics, setStatistics] = useState<MerchantStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    search: '',
    location: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  // Fetch merchants
  const fetchMerchants = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value))
      });

      const response = await fetch(`/api/merchants?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMerchants(data.data.merchants);
        setPagination(data.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching merchants:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStatistics = async () => {
    try {
      const response = await fetch('/api/merchants/statistics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStatistics(data.data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  useEffect(() => {
    fetchMerchants();
    fetchStatistics();
  }, [pagination.page, filters]);

  // Update merchant status
  const updateMerchantStatus = async (merchantId: string, status: string, verificationStatus?: string) => {
    try {
      const response = await fetch(`/api/merchants/${merchantId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status, verification_status: verificationStatus })
      });

      if (response.ok) {
        fetchMerchants();
        fetchStatistics();
      }
    } catch (error) {
      console.error('Error updating merchant status:', error);
    }
  };

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      case 'suspended': return 'outline';
      default: return 'secondary';
    }
  };

  // Get verification status badge variant
  const getVerificationBadgeVariant = (status: string) => {
    switch (status) {
      case 'verified': return 'default';
      case 'unverified': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('merchantManagement.title')}</h1>
          <p className="text-muted-foreground">
            {t('merchantManagement.description')}
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          {t('merchantManagement.addMerchant')}
        </Button>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('merchantManagement.totalMerchants')}
              </CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.totalMerchants}</div>
              <p className="text-xs text-muted-foreground">
                {t('merchantManagement.allTime')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('merchantManagement.activeMerchants')}
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.activeMerchants}</div>
              <p className="text-xs text-muted-foreground">
                {t('merchantManagement.approvedAndActive')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('merchantManagement.pendingMerchants')}
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.pendingMerchants}</div>
              <p className="text-xs text-muted-foreground">
                {t('merchantManagement.awaitingApproval')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('merchantManagement.suspendedMerchants')}
              </CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.suspendedMerchants}</div>
              <p className="text-xs text-muted-foreground">
                {t('merchantManagement.temporarilyDisabled')}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            {t('merchantManagement.filters')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('merchantManagement.status')}</label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('merchantManagement.allStatuses')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('merchantManagement.allStatuses')}</SelectItem>
                  <SelectItem value="pending">{t('merchantManagement.pending')}</SelectItem>
                  <SelectItem value="approved">{t('merchantManagement.approved')}</SelectItem>
                  <SelectItem value="rejected">{t('merchantManagement.rejected')}</SelectItem>
                  <SelectItem value="suspended">{t('merchantManagement.suspended')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t('merchantManagement.businessType')}</label>
              <Select
                value={filters.category}
                onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('merchantManagement.allTypes')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('merchantManagement.allTypes')}</SelectItem>
                  <SelectItem value="warung">{t('merchantManagement.warung')}</SelectItem>
                  <SelectItem value="toko">{t('merchantManagement.toko')}</SelectItem>
                  <SelectItem value="restoran">{t('merchantManagement.restoran')}</SelectItem>
                  <SelectItem value="cafe">{t('merchantManagement.cafe')}</SelectItem>
                  <SelectItem value="minimarket">{t('merchantManagement.minimarket')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t('merchantManagement.search')}</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('merchantManagement.searchPlaceholder')}
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t('merchantManagement.location')}</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('merchantManagement.locationPlaceholder')}
                  value={filters.location}
                  onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Merchants Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('merchantManagement.merchantsList')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('merchantManagement.businessName')}</TableHead>
                <TableHead>{t('merchantManagement.owner')}</TableHead>
                <TableHead>{t('merchantManagement.businessType')}</TableHead>
                <TableHead>{t('merchantManagement.status')}</TableHead>
                <TableHead>{t('merchantManagement.verification')}</TableHead>
                <TableHead>{t('merchantManagement.rating')}</TableHead>
                <TableHead>{t('merchantManagement.totalOrders')}</TableHead>
                <TableHead>{t('merchantManagement.totalRevenue')}</TableHead>
                <TableHead>{t('merchantManagement.joinedAt')}</TableHead>
                <TableHead className="text-right">{t('merchantManagement.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    {t('common.loading')}...
                  </TableCell>
                </TableRow>
              ) : merchants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    {t('merchantManagement.noMerchants')}
                  </TableCell>
                </TableRow>
              ) : (
                merchants.map((merchant) => (
                  <TableRow key={merchant.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        {merchant.business_logo ? (
                          <img
                            src={merchant.business_logo}
                            alt={merchant.business_name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            <Store className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <div className="font-medium">{merchant.business_name}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {merchant.business_address}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{merchant.users.full_name}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {merchant.business_phone}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {merchant.users.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{merchant.business_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(merchant.status)}>
                        {merchant.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getVerificationBadgeVariant(merchant.verification_status)}>
                        {merchant.verification_status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{merchant.rating.toFixed(1)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{merchant.total_orders}</TableCell>
                    <TableCell>{formatCurrency(merchant.total_revenue)}</TableCell>
                    <TableCell>{formatDate(merchant.joined_at)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>{t('merchantManagement.actions')}</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedMerchant(merchant);
                              setIsDetailOpen(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            {t('merchantManagement.viewDetails')}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            {t('merchantManagement.edit')}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {merchant.status === 'pending' && (
                            <DropdownMenuItem
                              onClick={() => updateMerchantStatus(merchant.id, 'approved', 'verified')}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              {t('merchantManagement.approve')}
                            </DropdownMenuItem>
                          )}
                          {merchant.status === 'approved' && (
                            <DropdownMenuItem
                              onClick={() => updateMerchantStatus(merchant.id, 'suspended')}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              {t('merchantManagement.suspend')}
                            </DropdownMenuItem>
                          )}
                          {merchant.status === 'suspended' && (
                            <DropdownMenuItem
                              onClick={() => updateMerchantStatus(merchant.id, 'approved')}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              {t('merchantManagement.reactivate')}
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Merchant Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('merchantManagement.merchantDetails')}</DialogTitle>
            <DialogDescription>
              {t('merchantManagement.merchantDetailsDescription')}
            </DialogDescription>
          </DialogHeader>
          {selectedMerchant && (
            <div className="space-y-6">
              {/* Business Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">{t('merchantManagement.businessInfo')}</h3>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.businessName')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.business_name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.businessType')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.business_type}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.businessDescription')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.business_description}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.businessAddress')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.business_address}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">{t('merchantManagement.ownerInfo')}</h3>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.ownerName')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.users.full_name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.email')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.users.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('merchantManagement.phone')}</label>
                      <p className="text-sm text-muted-foreground">{selectedMerchant.business_phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business Statistics */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      <div>
                        <p className="text-sm font-medium">{t('merchantManagement.rating')}</p>
                        <p className="text-2xl font-bold">{selectedMerchant.rating.toFixed(1)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium">{t('merchantManagement.totalOrders')}</p>
                        <p className="text-2xl font-bold">{selectedMerchant.total_orders}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="text-sm font-medium">{t('merchantManagement.totalRevenue')}</p>
                        <p className="text-2xl font-bold">{formatCurrency(selectedMerchant.total_revenue)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Delivery Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t('merchantManagement.deliverySettings')}</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium">{t('merchantManagement.deliveryRadius')}</label>
                    <p className="text-sm text-muted-foreground">{selectedMerchant.delivery_radius} km</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t('merchantManagement.deliveryFee')}</label>
                    <p className="text-sm text-muted-foreground">{formatCurrency(selectedMerchant.delivery_fee)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t('merchantManagement.minimumOrder')}</label>
                    <p className="text-sm text-muted-foreground">{formatCurrency(selectedMerchant.minimum_order)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MerchantManagement;
