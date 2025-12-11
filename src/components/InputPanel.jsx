import React, { useState } from 'react';
import { Building2, Users, Hash, Target, Plus, X, AlertTriangle } from 'lucide-react';
import useStore from '../store/useStore';
import { validateInputs } from '../services/calendarService';

export default function InputPanel({ onGenerate, isGenerating }) {
  const {
    company,
    updateCompany,
    personas,
    addPersona,
    removePersona,
    keywords,
    addKeyword,
    removeKeyword,
  } = useStore();

  const [newSubreddit, setNewSubreddit] = useState('');
  const [newPersona, setNewPersona] = useState({ username: '', info: '' });
  const [newKeyword, setNewKeyword] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [activeSection, setActiveSection] = useState('company');

  const handleAddSubreddit = () => {
    if (newSubreddit.trim()) {
      const formatted = newSubreddit.startsWith('r/') ? newSubreddit : `r/${newSubreddit}`;
      if (!company.subreddits.includes(formatted)) {
        updateCompany({ subreddits: [...company.subreddits, formatted] });
      }
      setNewSubreddit('');
    }
  };

  const handleRemoveSubreddit = (sub) => {
    updateCompany({ subreddits: company.subreddits.filter((s) => s !== sub) });
  };

  const handleAddPersona = () => {
    if (newPersona.username.trim() && newPersona.info.trim()) {
      addPersona(newPersona);
      setNewPersona({ username: '', info: '' });
    }
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim()) {
      addKeyword(newKeyword.trim());
      setNewKeyword('');
    }
  };

  const handleGenerate = () => {
    const errors = validateInputs(company, personas, keywords);
    setValidationErrors(errors);

    if (errors.length === 0) {
      onGenerate();
    }
  };

  const sections = [
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'personas', label: 'Personas', icon: Users, count: personas.length },
    { id: 'keywords', label: 'Keywords', icon: Hash, count: keywords.length },
    { id: 'targeting', label: 'Targeting', icon: Target },
  ];

  return (
    <div className="card overflow-hidden">
      {/* Section Tabs */}
      <div className="flex border-b border-reddit-border overflow-x-auto">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors
              ${activeSection === section.id
                ? 'text-reddit-orange border-b-2 border-reddit-orange bg-reddit-orange/5'
                : 'text-gray-400 hover:text-gray-200'
              }`}
          >
            <section.icon size={16} />
            {section.label}
            {section.count !== undefined && (
              <span className="bg-reddit-dark px-2 py-0.5 rounded text-xs">
                {section.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="p-5">
        {/* Company Section */}
        {activeSection === 'company' && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={company.name}
                onChange={(e) => updateCompany({ name: e.target.value })}
                placeholder="e.g., Slideforge"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Website
              </label>
              <input
                type="text"
                value={company.website}
                onChange={(e) => updateCompany({ website: e.target.value })}
                placeholder="e.g., slideforge.ai"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description *
              </label>
              <textarea
                value={company.description}
                onChange={(e) => updateCompany({ description: e.target.value })}
                placeholder="What does this product do? This helps generate relevant content."
                className="input-field min-h-[100px] resize-y"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Posts Per Week
              </label>
              <input
                type="number"
                min="1"
                max="7"
                value={company.postsPerWeek}
                onChange={(e) =>
                  updateCompany({ postsPerWeek: parseInt(e.target.value) || 1 })
                }
                className="input-field w-24"
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 2-4 posts per week for natural presence
              </p>
            </div>
          </div>
        )}

        {/* Personas Section */}
        {activeSection === 'personas' && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-sm text-gray-400 mb-4">
              Create Reddit personas with different backgrounds. They'll engage naturally with posts.
            </p>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {personas.map((persona) => (
                <div
                  key={persona.id}
                  className="p-4 bg-reddit-dark rounded-xl border border-reddit-border group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm text-blue-400">
                      u/{persona.username}
                    </span>
                    <button
                      onClick={() => removePersona(persona.id)}
                      className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2">{persona.info}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-reddit-border">
              <h4 className="text-sm font-medium text-gray-300 mb-3">Add New Persona</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  value={newPersona.username}
                  onChange={(e) =>
                    setNewPersona({ ...newPersona, username: e.target.value })
                  }
                  placeholder="Username (e.g., tech_enthusiast)"
                  className="input-field"
                />
                <textarea
                  value={newPersona.info}
                  onChange={(e) =>
                    setNewPersona({ ...newPersona, info: e.target.value })
                  }
                  placeholder="Background info (job, interests, why they'd use this product...)"
                  className="input-field min-h-[80px]"
                />
                <button
                  onClick={handleAddPersona}
                  disabled={!newPersona.username.trim() || !newPersona.info.trim()}
                  className="btn-secondary w-full flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  Add Persona
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Keywords Section */}
        {activeSection === 'keywords' && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-sm text-gray-400 mb-4">
              Target keywords/queries that people search for (e.g., ChatGPT queries, Google searches).
            </p>

            <div className="flex flex-wrap gap-2 max-h-[250px] overflow-y-auto p-1">
              {keywords.map((kw) => (
                <div
                  key={kw.id}
                  className="tag group"
                >
                  <span className="text-purple-400 font-mono text-xs">{kw.id}</span>
                  <span className="text-gray-200">{kw.keyword}</span>
                  <button
                    onClick={() => removeKeyword(kw.id)}
                    className="text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-4 border-t border-reddit-border">
              <input
                type="text"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                placeholder="Add keyword..."
                className="input-field flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleAddKeyword()}
              />
              <button
                onClick={handleAddKeyword}
                disabled={!newKeyword.trim()}
                className="btn-secondary"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Targeting Section */}
        {activeSection === 'targeting' && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-sm text-gray-400 mb-4">
              Select subreddits where your target audience hangs out.
            </p>

            <div className="flex flex-wrap gap-2">
              {company.subreddits.map((sub) => (
                <div key={sub} className="tag">
                  <span className="text-reddit-orange">{sub}</span>
                  <button
                    onClick={() => handleRemoveSubreddit(sub)}
                    className="text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-4 border-t border-reddit-border">
              <input
                type="text"
                value={newSubreddit}
                onChange={(e) => setNewSubreddit(e.target.value)}
                placeholder="Add subreddit (e.g., productivity)"
                className="input-field flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleAddSubreddit()}
              />
              <button
                onClick={handleAddSubreddit}
                disabled={!newSubreddit.trim()}
                className="btn-secondary"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-yellow-200">
                <strong>Tip:</strong> Max 2 posts per subreddit per week to avoid looking spammy.
              </p>
            </div>
          </div>
        )}

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
            <div className="flex items-center gap-2 text-red-400 font-medium mb-2">
              <AlertTriangle size={16} />
              Please fix the following:
            </div>
            <ul className="text-sm text-red-300 space-y-1">
              {validationErrors.map((error, i) => (
                <li key={i}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              🚀 Generate Content Calendar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
