import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { Employee } from '../../../../types/employee';
import { formatDate, getEmploymentStatusColor } from './profileHelpers';
import { getProfileCompletion, completionColor } from './profileCompletion';

const StatBox = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-white border border-gray-200 p-4 rounded-lg">
    <div className="text-sm font-medium text-gray-500 uppercase mb-1">{label}</div>
    <div className="text-3xl font-semibold text-gray-900">{value}</div>
  </div>
);

const InfoRow = ({ label, value, valueClassName = '' }: {
  label: string;
  value: React.ReactNode;
  valueClassName?: string;
}) => (
  <div className="flex justify-between py-2 border-b border-gray-100">
    <span className="text-base text-gray-600">{label}</span>
    <span className={`text-base font-medium text-gray-900 ${valueClassName}`}>{value}</span>
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white border border-gray-200 rounded-lg p-6">
    <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">{title}</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
      {children}
    </div>
  </div>
);

interface Props {
  employee: Employee;
}

const CompletionCard = ({ employee }: Props) => {
  const { percent, completed, total, missing } = getProfileCompletion(employee);
  const color = completionColor(percent);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide">
          Profile Completion
        </h3>
        <span className="text-2xl font-semibold" style={{ color }}>{percent}%</span>
      </div>

      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
        <div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, backgroundColor: color }} />
      </div>
      <p className="text-sm text-gray-500 mb-4">{completed} of {total} details filled in</p>

      {missing.length === 0 ? (
        <div className="flex items-center text-sm text-green-600">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          All set, nothing left to fill in.
        </div>
      ) : (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Still missing:</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-1">
            {missing.map((item) => (
              <li key={item} className="flex items-center text-sm text-gray-600">
                <Circle className="w-3.5 h-3.5 mr-2 text-gray-300" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const ProfileOverview = ({ employee }: Props) => {
  return (
    <div className="space-y-8">
      <CompletionCard employee={employee} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatBox label="Skills" value={employee.skills?.length || 0} />
        <StatBox label="Certifications" value={employee.certifications?.length || 0} />
        <StatBox label="Contacts" value={employee.emergencyContacts?.length || 0} />
        <StatBox label="Rating" value={employee.currentRating?.toFixed(1) || 'N/A'} />
      </div>

      <Section title="Personal Information">
        <InfoRow label="Full Name" value={employee.name} />
        <InfoRow label="Email" value={employee.email} />
        <InfoRow label="Gender" value={employee.gender || 'Not specified'} />
        <InfoRow label="Employee ID" value={employee.employeeId || employee._id.slice(0, 8)} />
        <InfoRow label="Position" value={employee.position} />
        <InfoRow label="Company" value={employee.company} />
      </Section>

      <Section title="Contact Information">
        <InfoRow label="Phone" value={employee.phone || 'Not provided'} />
        <InfoRow label="Department" value={employee.department || 'Not assigned'} />
        <InfoRow label="Address" value={employee.address || 'Not provided'} />
        <InfoRow label="City" value={employee.city || 'Not provided'} />
        <InfoRow label="State" value={employee.state || 'Not provided'} />
        <InfoRow label="ZIP Code" value={employee.zipCode || 'Not provided'} />
        <div className="md:col-span-2">
          <InfoRow label="Country" value={employee.country || 'Not provided'} />
        </div>
      </Section>

      <Section title="Employment Details">
        <InfoRow
          label="Employment Status"
          value={employee.employmentStatus}
          valueClassName={`px-2 py-0.5 rounded ${getEmploymentStatusColor(employee.employmentStatus)}`}
        />
        <InfoRow label="Work Type" value={employee.workType} />
        <InfoRow label="Hire Date" value={employee.hireDate ? formatDate(employee.hireDate) : 'Not set'} />
        <InfoRow label="Salary" value={employee.salary ? `$${employee.salary.toLocaleString()}` : 'Not set'} />
        <InfoRow label="Hourly Rate" value={employee.hourlyRate ? `$${employee.hourlyRate}/hr` : 'Not set'} />
        <InfoRow label="Available for Shifts" value={employee.isAvailable ? 'Yes' : 'No'} />
      </Section>

      <Section title="System Information">
        <InfoRow label="Created At" value={employee.createdAt ? formatDate(employee.createdAt) : 'Not available'} />
        <InfoRow label="Last Updated" value={employee.updatedAt ? formatDate(employee.updatedAt) : 'Not available'} />
      </Section>

      {employee.notes && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">Notes</h3>
          <p className="text-base text-gray-700 leading-relaxed">{employee.notes}</p>
        </div>
      )}
    </div>
  );
};

export default ProfileOverview;
