/// <reference types="@testing-library/jest-dom" />
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CompanyShow from '../CompanyShow';
import '@testing-library/jest-dom/extend-expect';

// Mock fetch function
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock company data
const mockCompanies = [
  {
    _id: '1',
    companyName: 'Test Company 1',
    companyCity: 'Test City 1',
    companyRegisteredDate: '2024-01-01',
    companyCategory: 'Technology',
    companyPhoto: 'test1.jpg',
    companyDate: '2024-01-01'
  },
  {
    _id: '2',
    companyName: 'Test Company 2',
    companyCity: 'Test City 2',
    companyRegisteredDate: '2024-01-02',
    companyCategory: 'Finance',
    companyPhoto: 'test2.jpg',
    companyDate: '2024-01-02'
  }
];

// Helper function to render component
const renderCompanyShow = () => {
  return render(
    <BrowserRouter>
      <CompanyShow theme="light" />
    </BrowserRouter>
  );
};

describe('CompanyShow Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    renderCompanyShow();
    const loadingElement = screen.getByTestId('loading-spinner');
    expect(loadingElement).toBeInTheDocument();
  });

  it('renders companies after successful fetch', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCompanies,
    });

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getByText('Test Company 1')).toBeInTheDocument();
      expect(screen.getByText('Test Company 2')).toBeInTheDocument();
      expect(screen.getByText('Test City 1')).toBeInTheDocument();
      expect(screen.getByText('Test City 2')).toBeInTheDocument();
      expect(screen.getAllByText('Technology')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Finance')[0]).toBeInTheDocument();
    });
  });

  it('shows correct company count', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCompanies,
    });

    renderCompanyShow();

    await waitFor(() => {
      expect(screen.getByText('Companies (2)')).toBeInTheDocument();
    });
  });

  it('opens delete confirmation modal when delete button is clicked', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCompanies,
    });

    renderCompanyShow();

    await waitFor(() => {
      const deleteButtons = screen.getAllByLabelText('Delete');
      fireEvent.click(deleteButtons[0]);
    });

    expect(screen.getByText(/Are you sure you want to delete/i)).toBeInTheDocument();
  });

  it('deletes company when confirmed', async () => {
    // Mock initial fetch
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockCompanies,
      })
      // Mock delete request
      .mockResolvedValueOnce({
        ok: true,
      })
      // Mock refetch after delete
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockCompanies.slice(1),
      });

    renderCompanyShow();

    // Wait for companies to load
    await waitFor(() => {
      const deleteButtons = screen.getAllByLabelText('Delete');
      fireEvent.click(deleteButtons[0]);
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        `${process.env.REACT_APP_SERVER_URL}/companyshow/1`,
        expect.objectContaining({
          method: 'DELETE',
          credentials: 'include',
        })
      );
    });
  });

  it('opens edit modal when edit button is clicked', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCompanies,
    });

    renderCompanyShow();

    await waitFor(() => {
      const editButtons = screen.getAllByLabelText('Edit');
      fireEvent.click(editButtons[0]);
    });

    expect(screen.getByText('Edit Company')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Company 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test City 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Technology')).toBeInTheDocument();
  });

  it('updates company when edit form is submitted', async () => {
    // Mock initial fetch
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockCompanies,
      })
      // Mock update request
      .mockResolvedValueOnce({
        ok: true,
      })
      // Mock refetch after update
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{
          ...mockCompanies[0],
          companyName: 'Updated Company',
          companyCity: 'Updated City',
          companyCategory: 'Updated Category'
        }, mockCompanies[1]],
      });

    renderCompanyShow();

    // Wait for companies to load and click edit
    await waitFor(() => {
      const editButtons = screen.getAllByLabelText('Edit');
      fireEvent.click(editButtons[0]);
    });

    // Update form fields
    fireEvent.change(screen.getByLabelText('Company Name'), {
      target: { value: 'Updated Company' }
    });
    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'Updated City' }
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Updated Category' }
    });

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        `${process.env.REACT_APP_SERVER_URL}/companyshow/1`,
        expect.objectContaining({
          method: 'PUT',
          body: expect.stringContaining('Updated Company')
        })
      );
    });
  });

  it('renders "Add Company" link', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCompanies,
    });

    renderCompanyShow();

    expect(screen.getByText('Add Company')).toBeInTheDocument();
    const addCompanyLink = screen.getByText('Add Company').closest('a');
    expect(addCompanyLink).toHaveAttribute('href', '/form');
  });

  it('handles fetch error gracefully', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Failed to fetch'));

    renderCompanyShow();

    // Should show loading first
    const loadingElement = screen.getByTestId('loading-spinner');
    expect(loadingElement).toBeInTheDocument();

    // Should finish loading even after error
    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });
  });
}); 