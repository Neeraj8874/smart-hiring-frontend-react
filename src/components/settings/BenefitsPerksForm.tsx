"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";

interface BenefitsPerksFormProps {
  isCreating: boolean;
  isEditing: boolean;
  selectedBenefitPerk: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}

interface BenefitPerkFormData {
  name: string;
  description: string;
  isActive: boolean;
}

export default function BenefitsPerksForm({
  isCreating,
  isEditing,
  selectedBenefitPerk,
  onSave,
  isLoading
}: BenefitsPerksFormProps) {
  const [benefitPerkForm, setBenefitPerkForm] = useState<BenefitPerkFormData>({
    name: '',
    description: '',
    isActive: true
  });

  // Initialize form when editing or creating
  useEffect(() => {
    if (isEditing && selectedBenefitPerk) {
      // Initialize form for editing with existing benefit/perk data
      setBenefitPerkForm({
        name: selectedBenefitPerk.name || '',
        description: selectedBenefitPerk.description || '',
        isActive: selectedBenefitPerk.isActive ?? true
      });
    } else if (isCreating) {
      // Initialize form for creating new benefit/perk
      setBenefitPerkForm({ 
        name: '', 
        description: '',
        isActive: true 
      });
    } else {
      // Reset form when neither creating nor editing
      setBenefitPerkForm({ 
        name: '', 
        description: '',
        isActive: true 
      });
    }
  }, [isCreating, isEditing, selectedBenefitPerk]);

  const handleSave = () => {
    onSave(benefitPerkForm);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="benefitperk-name" className="text-sm font-medium text-gray-700">Benefit/Perk Name *</Label>
        <Input
          id="benefitperk-name"
          value={benefitPerkForm.name}
          onChange={(e) => setBenefitPerkForm({ ...benefitPerkForm, name: e.target.value })}
          placeholder="Enter benefit or perk name"
          className="h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] w-full"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="benefitperk-description" className="text-sm font-medium text-gray-700">Description</Label>
        <Textarea
          id="benefitperk-description"
          value={benefitPerkForm.description}
          onChange={(e) => setBenefitPerkForm({ ...benefitPerkForm, description: e.target.value })}
          placeholder="Enter benefit or perk description"
          className="min-h-[60px] resize-none px-3 py-2 text-sm w-full"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="benefitperk-isActive" className="text-sm font-medium text-gray-700">Active Status</Label>
        <div className="flex items-center space-x-2">
          <Switch
            id="benefitperk-isActive"
            checked={benefitPerkForm.isActive}
            onCheckedChange={(checked) => setBenefitPerkForm({ ...benefitPerkForm, isActive: checked })}
          />
          <Label htmlFor="benefitperk-isActive" className="text-sm text-gray-600">
            {benefitPerkForm.isActive ? 'Active' : 'Inactive'}
          </Label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button
          className="bg-[#0d9488] hover:bg-[#0d9488]/90 h-10 px-6 text-sm font-medium"
          onClick={handleSave}
          disabled={isLoading || !benefitPerkForm.name}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isCreating ? 'Create Benefit/Perk' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
