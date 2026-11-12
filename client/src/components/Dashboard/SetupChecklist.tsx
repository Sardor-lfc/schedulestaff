import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Rocket, X } from 'lucide-react';
import GlobalContext from '../Shifts/context/GlobalContext';
import { useEmployees } from '../../hooks/useEmployeesQuery';
import { useCompanies } from '../Company/queries';
import { useDashboardSettings, usePatchSetting } from '../../hooks/useSettingsQuery';

interface Step {
  key: string;
  label: string;
  detail: string;
  done: boolean;
  to: string;
}


function SetupChecklist() {
  const { data: settings } = useDashboardSettings();
  const { data: employees = [], isPending: employeesLoading } = useEmployees();
  const { data: companies = [], isPending: companiesLoading } = useCompanies();
  const { savedEvents, loading: shiftsLoading } = useContext(GlobalContext);
  const patch = usePatchSetting();

  if (!settings || employeesLoading || companiesLoading || shiftsLoading) return null;
  if (settings.layout.showSetupChecklist === false) return null;

  const steps: Step[] = [
    {
      key: 'company',
      label: 'Add your company',
      detail: 'Shifts and employees hang off a company.',
      done: companies.length > 0,
      to: '/form'
    },
    {
      key: 'location',
      label: 'Pin a location',
      detail: 'Staff clock in by GPS, so each site needs a pin and a radius.',
      done: companies.some((c) => (c.locations || []).length > 0),
      to: companies[0] ? `/edit-company/${companies[0]._id}` : '/companyshow'
    },
    {
      key: 'positions',
      label: 'Name your positions',
      detail: 'Barista, Cashier, Supervisor. Keeps every form spelling them the same way.',
      done: settings.org.positions.length > 0,
      to: '/setting'
    },
    {
      key: 'employees',
      label: 'Add employees',
      detail: 'The people you schedule.',
      done: employees.length > 0,
      to: '/employee'
    },
    {
      key: 'shift',
      label: 'Create your first shift',
      detail: 'Click any day on the calendar, or drag a shift to move it.',
      done: savedEvents.length > 0,
      to: '/shifts'
    },
    {
      key: 'publish',
      label: 'Publish the week',
      detail: 'Shifts are drafts until you publish. Nobody sees a draft.',
      done: savedEvents.some((shift) => !!shift.publishedAt),
      to: '/shifts'
    },
    {
      key: 'invite',
      label: 'Invite your staff',
      detail: 'An invite link gives them a login for their own schedule and time clock.',
      done: employees.some((e) => !!e.linkedUserId),
      to: '/employee'
    }
  ];

  const remaining = steps.filter((step) => !step.done);
  if (remaining.length === 0) return null;

  const dismiss = () => patch.mutate({ key: 'layout.showSetupChecklist', value: false });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-blue-200 dark:border-blue-800">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <Rocket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Getting set up</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {steps.length - remaining.length} of {steps.length} done
            </p>
          </div>
        </div>
        <button
          onClick={dismiss}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Hide this checklist"
          title="Hide this checklist"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ol className="space-y-2">
        {steps.map((step) => (
          <li
            key={step.key}
            className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 ${
              step.done ? 'opacity-60' : 'bg-gray-50 dark:bg-gray-700/40'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              {step.done ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 dark:text-gray-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className={`font-medium ${step.done ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                  {step.label}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{step.detail}</div>
              </div>
            </div>
            {!step.done && (
              <Link
                to={step.to}
                className="shrink-0 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Do it
              </Link>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default SetupChecklist;
