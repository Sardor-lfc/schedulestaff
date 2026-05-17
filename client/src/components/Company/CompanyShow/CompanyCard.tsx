import React from 'react';
import { Building2, MapPin, Calendar, Tag, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../shared/ui/Card';
import { Button } from '../shared/ui/Button';
import { Company } from './types';

interface Props {
  company: Company;
  onEdit: (id: string) => void;
  onDelete: (company: Company) => void;
}

const CompanyCard = ({ company, onEdit, onDelete }: Props) => {
  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              {company.companyPhoto ? (
                <img
                  src={`${process.env.REACT_APP_SERVER_URL}/${company.companyPhoto}`}
                  alt={company.companyName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-semibold text-gray-900 dark:text-white truncate">
              {company.companyName}
            </h4>
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 mt-1">
              <Tag className="w-3 h-3" />
              {company.companyCategory}
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="w-4 h-4" />
            <span>{company.companyCity}, {company.companyCountry}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="w-4 h-4" />
            <span>{company.companyDate || company.companyRegisteredDate}</span>
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(company._id)}
            className="flex-1 flex items-center justify-center gap-1.5"
          >
            <Edit className="w-4 h-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(company)}
            className="flex-1 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CompanyCard;
