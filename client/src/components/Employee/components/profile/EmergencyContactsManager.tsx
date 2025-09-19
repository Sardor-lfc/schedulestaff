import React, { useState } from 'react';
import { EmergencyContact } from '../../../../types/employee';
import { Plus, X, Phone, Mail, MapPin, Star } from 'lucide-react';
import { Button } from '../../../ui/button';

interface EmergencyContactsManagerProps {
  emergencyContacts: EmergencyContact[];
  onContactsChange: (contacts: EmergencyContact[]) => void;
  readOnly?: boolean;
}

export const EmergencyContactsManager: React.FC<EmergencyContactsManagerProps> = ({
  emergencyContacts,
  onContactsChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newContact, setNewContact] = useState<Partial<EmergencyContact>>({
    name: '',
    relationship: '',
    phone: '',
    email: '',
    address: '',
    isPrimary: false
  });

  const handleAddContact = () => {
    if (newContact.name && newContact.relationship && newContact.phone) {
      const contact: EmergencyContact = {
        _id: Date.now().toString(),
        name: newContact.name,
        relationship: newContact.relationship,
        phone: newContact.phone,
        email: newContact.email || undefined,
        address: newContact.address || undefined,
        isPrimary: newContact.isPrimary || false
      };

      let updatedContacts = [...emergencyContacts, contact];

      if (contact.isPrimary) {
        updatedContacts = updatedContacts.map(c =>
          c._id === contact._id ? c : { ...c, isPrimary: false }
        );
      }

      onContactsChange(updatedContacts);
      setNewContact({
        name: '',
        relationship: '',
        phone: '',
        email: '',
        address: '',
        isPrimary: false
      });
      setIsAdding(false);
    }
  };

  const handleRemoveContact = (contactId: string) => {
    onContactsChange(emergencyContacts.filter(contact => contact._id !== contactId));
  };

  const handleSetPrimary = (contactId: string) => {
    onContactsChange(
      emergencyContacts.map(contact => ({
        ...contact,
        isPrimary: contact._id === contactId
      }))
    );
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Phone className="w-5 h-5 mr-2" />
          Emergency Contacts
        </h3>
        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Contact
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                placeholder="Contact's full name"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Relationship *
              </label>
              <select
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                <option value="">Select relationship</option>
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
                <option value="Child">Child</option>
                <option value="Friend">Friend</option>
                <option value="Other Family">Other Family</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                placeholder="(555) 123-4567"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={newContact.email}
                onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                placeholder="contact@email.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={newContact.address}
                onChange={(e) => setNewContact({ ...newContact, address: e.target.value })}
                placeholder="Full address"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newContact.isPrimary}
                  onChange={(e) => setNewContact({ ...newContact, isPrimary: e.target.checked })}
                  className="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                />
                <span className="text-sm font-medium text-gray-700">
                  Set as primary emergency contact
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAdding(false);
                setNewContact({
                  name: '',
                  relationship: '',
                  phone: '',
                  email: '',
                  address: '',
                  isPrimary: false
                });
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddContact}
              disabled={!newContact.name || !newContact.relationship || !newContact.phone}
            >
              Add Contact
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {emergencyContacts.map((contact) => (
          <div key={contact._id} className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="font-medium text-gray-900">{contact.name}</h4>
                  {contact.isPrimary && (
                    <div className="flex items-center px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">
                      <Star className="w-3 h-3 mr-1" />
                      Primary
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-3">{contact.relationship}</p>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{formatPhone(contact.phone)}</span>
                  </div>
                  {contact.email && (
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{contact.email}</span>
                    </div>
                  )}
                  {contact.address && (
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{contact.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {!readOnly && (
                <div className="flex items-center space-x-2 ml-4">
                  {!contact.isPrimary && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSetPrimary(contact._id!)}
                      className="text-yellow-600 hover:text-yellow-700"
                    >
                      <Star className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveContact(contact._id!)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
        {emergencyContacts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Phone className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No emergency contacts added yet</p>
          </div>
        )}
      </div>
    </div>
  );
};