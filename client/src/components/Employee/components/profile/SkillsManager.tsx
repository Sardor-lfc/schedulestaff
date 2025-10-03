import React, { useState } from 'react';
import { Skill } from '../../../../types/employee';
import { Plus, X, Award, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../../ui/button';

interface SkillsManagerProps {
  skills: Skill[];
  onSkillsChange: (skills: Skill[]) => void;
  readOnly?: boolean;
}

export const SkillsManager: React.FC<SkillsManagerProps> = ({
  skills,
  onSkillsChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newSkill, setNewSkill] = useState<Partial<Skill>>({
    name: '',
    level: 'Beginner',
    verified: false
  });

  const handleAddSkill = () => {
    if (newSkill.name && newSkill.level) {
      const skill: Skill = {
        name: newSkill.name,
        level: newSkill.level as Skill['level'],
        verified: false,
        dateAcquired: new Date()
      };
      const updatedSkills = [...skills, skill];
      onSkillsChange(updatedSkills);
      setNewSkill({ name: '', level: 'Beginner', verified: false });
      setIsAdding(false);
    }
  };

  const handleRemoveSkill = (index: number) => {
    const updatedSkills = skills.filter((_, i) => i !== index);
    onSkillsChange(updatedSkills);
  };

  const handleVerifySkill = (index: number) => {
    const updatedSkills = skills.map((skill, i) =>
      i === index ? { ...skill, verified: !skill.verified } : skill
    );
    onSkillsChange(updatedSkills);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-gray-100 text-gray-800';
      case 'Intermediate': return 'bg-blue-100 text-blue-800';
      case 'Advanced': return 'bg-green-100 text-green-800';
      case 'Expert': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Award className="w-5 h-5 mr-2" />
          Skills & Expertise
        </h3>
        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Skill
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skill Name
              </label>
              <input
                type="text"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                placeholder="e.g., JavaScript, Project Management"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Proficiency Level
              </label>
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value as Skill['level'] })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAdding(false);
                setNewSkill({ name: '', level: 'Beginner', verified: false });
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAddSkill}
              disabled={!newSkill.name}
            >
              Add Skill
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {skills.map((skill: Skill, index: number) => (
          <div key={`${skill.name}-${index}`} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900">{skill.name}</span>
                {skill.verified ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-gray-400" />
                )}
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getLevelColor(skill.level)}`}>
                {skill.level}
              </span>
            </div>
            {!readOnly && (
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleVerifySkill(index)}
                  className="text-green-600 hover:text-green-700"
                >
                  {skill.verified ? 'Unverify' : 'Verify'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleRemoveSkill(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        ))}
        {skills.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Award className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No skills added yet</p>
          </div>
        )}
      </div>
    </div>
  );
};