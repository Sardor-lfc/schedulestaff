import React from 'react';
import { Building2, Globe, Tag, TrendingUp, LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../shared/ui/Card';

interface Stat {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

interface Props {
  totalCompanies: number;
  regionCount: number;
  categoryCount: number;
}

const CompanyStats = ({ totalCompanies, regionCount, categoryCount }: Props) => {
  const stats: Stat[] = [
    { title: 'Total Companies', value: totalCompanies, icon: Building2, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { title: 'Active Regions', value: regionCount, icon: Globe, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    { title: 'Categories', value: categoryCount, icon: Tag, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    { title: 'Growth Rate', value: '18%', icon: TrendingUp, color: 'text-orange-600', bgColor: 'bg-orange-50' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor} dark:bg-opacity-20`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default CompanyStats;
