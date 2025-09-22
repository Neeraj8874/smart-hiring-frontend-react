"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface CountriesFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedCountry: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface CountryFormData {
  name: string;
  currency: string;
  currencySymbol: string;
  isActive: boolean;
}

export default function CountriesForm({
  isCreating,
  isEditing,
  selectedCountry,
  onSave,
  isLoading
}: CountriesFormProps) {
  const [countryForm, setCountryForm] = useState<CountryFormData>({
    name: '',
    currency: '',
    currencySymbol: '',
    isActive: true
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedCountry) {
      // Initialize form for editing with existing country data
      setCountryForm({
        name: selectedCountry.name || '',
        currency: selectedCountry.currency || '',
        currencySymbol: selectedCountry.currencySymbol || '',
        isActive: selectedCountry.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new country
      setCountryForm({ 
        name: '', 
        currency: '', 
        currencySymbol: '',
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setCountryForm({ 
        name: '', 
        currency: '', 
        currencySymbol: '',
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedCountry]);

  const handleSave = () => {
    onSave(countryForm);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="country-name" className="text-sm font-medium text-gray-700">Country Name *</Label>
        <Input
          id="country-name"
          value={countryForm.name}
          onChange={(e) => setCountryForm({ ...countryForm, name: e.target.value })}
          placeholder="Enter country name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country-currency-symbol" className="text-sm font-medium text-gray-700">Currency Symbol *</Label>
        <Input
          id="country-currency-symbol"
          value={countryForm.currencySymbol}
          onChange={(e) => setCountryForm({ ...countryForm, currencySymbol: e.target.value })}
          placeholder="Enter currency symbol (e.g., $, €, ₹)"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country-currency" className="text-sm font-medium text-gray-700">Currency *</Label>
        <Input
          id="country-currency"
          value={countryForm.currency}
          onChange={(e) => setCountryForm({ ...countryForm, currency: e.target.value })}
          placeholder="Enter currency (e.g., USD, EUR, INR)"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country-isActive" className="text-sm font-medium text-gray-700">Active Status</Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="country-isActive"
            checked={countryForm.isActive}
            onCheckedChange={(checked) => setCountryForm({ ...countryForm, isActive: checked })}
          />
          <Label htmlFor="country-isActive" className="text-sm text-gray-600">
            {countryForm.isActive ? 'Active' : 'Inactive'}
          </Label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !countryForm.name || !countryForm.currency || !countryForm.currencySymbol}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Country' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
