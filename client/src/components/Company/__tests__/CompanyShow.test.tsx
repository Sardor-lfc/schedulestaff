/// <reference types="@testing-library/jest-dom" />
import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CompanyShow from '../CompanyShow';
import { apiGet, apiDelete } from '../../../utils/api';
import '@testing-library/jest-dom';

jest.mock('../../../utils/api', () => ({
  apiGet: jest.fn(),
  apiDelete: jest.fn()
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

const mockApiGet = apiGet as jest.Mock;
const mockApiDelete = apiDelete as jest.Mock;

const mockCompanies = [
  {
    _id: '1',
    companyName: 'Test Company 1',
    companyCity: 'Test City 1',
    companyCountry: 'Testland',
    companyRegisteredDate: '2024-01-01',
    companyCategory: 'Technology',
    companyPhoto: 'test1.jpg',
    companyDate: '2024-01-01'
  },
  {
    _id: '2',
    companyName: 'Test Company 2',
    companyCity: 'Test City 2',
    companyCountry: 'Testland',
    companyRegisteredDate: '2024-01-02',
    companyCategory: 'Finance',
    companyPhoto: 'test2.jpg',
    companyDate: '2024-01-02'
  }
];

// retry off so a rejected query fails the first time instead of after a backoff
const renderCompanyShow = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CompanyShow theme="light" />
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('CompanyShow Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows neither cards nor the empty state while the query is pending', () => {
    mockApiGet.mockReturnValueOnce(new Promise(() => {}));

    renderCompanyShow();

    expect(screen.queryByText('Test Company 1')).not.toBeInTheDocument();
    expect(screen.queryByText('No Companies Found')).not.toBeInTheDocument();
  });

  it('renders companies after successful fetch', async () => {
    mockApiGet.mockResolvedValueOnce(mockCompanies);

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getByText('Test Company 1')).toBeInTheDocument();
    });
    expect(screen.getByText('Test Company 2')).toBeInTheDocument();
    expect(screen.getByText('Test City 1, Testland')).toBeInTheDocument();
    expect(screen.getByText('Test City 2, Testland')).toBeInTheDocument();
  });

  it('shows correct company count', async () => {
    mockApiGet.mockResolvedValueOnce(mockCompanies);

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getByText('2 Companies')).toBeInTheDocument();
    });
    expect(screen.getByText('2 companies found')).toBeInTheDocument();
  });

  it('opens delete confirmation modal when delete button is clicked', async () => {
    mockApiGet.mockResolvedValueOnce(mockCompanies);

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /delete/i })).toHaveLength(2);
    });

    fireEvent.click(screen.getAllByRole('button', { name: /delete/i })[0]);

    expect(screen.getByText(/Are you sure you want to delete "Test Company 1"/i)).toBeInTheDocument();
  });

  it('deletes company when confirmed', async () => {
    mockApiGet.mockResolvedValue(mockCompanies);
    mockApiDelete.mockResolvedValueOnce({});

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /delete/i })).toHaveLength(2);
    });

    fireEvent.click(screen.getAllByRole('button', { name: /delete/i })[0]);

    // the cards have Delete buttons too, so confirm from inside the modal
    const modal = screen.getByRole('heading', { name: 'Delete Company' }).parentElement as HTMLElement;
    fireEvent.click(within(modal).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(mockApiDelete).toHaveBeenCalledWith('/companyshow/1');
    });
  });

  it('navigates to the edit page when edit is clicked', async () => {
    mockApiGet.mockResolvedValueOnce(mockCompanies);

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /edit/i })).toHaveLength(2);
    });

    fireEvent.click(screen.getAllByRole('button', { name: /edit/i })[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/edit-company/1');
  });

  it('navigates to the form when "Add Company" is clicked', async () => {
    mockApiGet.mockResolvedValueOnce(mockCompanies);

    renderCompanyShow();

    fireEvent.click(screen.getByRole('button', { name: /add company/i }));

    expect(mockNavigate).toHaveBeenCalledWith('/form');
  });

  it('shows the error when the fetch fails', async () => {
    mockApiGet.mockRejectedValueOnce(new Error('Failed to load companies'));

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getByText('Failed to load companies')).toBeInTheDocument();
    });
    expect(screen.getByText('No Companies Found')).toBeInTheDocument();
  });
});
