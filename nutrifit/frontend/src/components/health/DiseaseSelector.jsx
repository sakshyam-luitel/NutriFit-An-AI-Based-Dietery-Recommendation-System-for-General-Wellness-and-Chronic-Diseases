/**
 * Disease selector component with categories.
 */

import React, { useState, useMemo } from 'react'
import { Check, Search, ChevronDown, ChevronUp } from 'lucide-react'
import Spinner from '../common/Spinner'

export default function DiseaseSelector({ diseases, selectedIds, onChange, isLoading }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCategories, setExpandedCategories] = useState(new Set())
  
  const groupedDiseases = useMemo(() => {
    const groups = {}
    diseases.forEach(disease => {
      const category = disease.category
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(disease)
    })
    return groups
  }, [diseases])
  
  const filteredGroups = useMemo(() => {
    if (!searchTerm) return groupedDiseases
    
    const filtered = {}
    Object.entries(groupedDiseases).forEach(([category, items]) => {
      const matchingItems = items.filter(d => 
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      if (matchingItems.length > 0) {
        filtered[category] = matchingItems
      }
    })
    return filtered
  }, [groupedDiseases, searchTerm])
  
  const toggleCategory = (category) => {
    setExpandedCategories(prev => {
      const next = new Set(prev)
      if (next.has(category)) {
        next.delete(category)
      } else {
        next.add(category)
      }
      return next
    })
  }
  
  const toggleDisease = (diseaseId) => {
    const newIds = selectedIds.includes(diseaseId)
      ? selectedIds.filter(id => id !== diseaseId)
      : [...selectedIds, diseaseId]
    onChange(newIds)
  }
  
  const formatCategory = (category) => {
    return category.charAt(0).toUpperCase() + category.slice(1)
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search conditions..."
          className="w-full pl-10 pr-4 py-2 bg-background-elevated border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:border-white transition-colors text-sm"
        />
      </div>
      
      {/* Selected count */}
      {selectedIds.length > 0 && (
        <div className="text-sm text-text-secondary">
          {selectedIds.length} condition{selectedIds.length > 1 ? 's' : ''} selected
        </div>
      )}
      
      {/* Categories */}
      <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
        {Object.entries(filteredGroups).map(([category, items]) => (
          <div key={category} className="border border-border rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleCategory(category)}
              className="w-full flex items-center justify-between px-4 py-3 bg-background-elevated hover:bg-background-tertiary transition-colors"
            >
              <span className="font-medium text-text-primary text-sm">
                {formatCategory(category)}
                <span className="ml-2 text-text-tertiary">({items.length})</span>
              </span>
              {expandedCategories.has(category) ? (
                <ChevronUp className="w-4 h-4 text-text-tertiary" />
              ) : (
                <ChevronDown className="w-4 h-4 text-text-tertiary" />
              )}
            </button>
            
            {expandedCategories.has(category) && (
              <div className="divide-y divide-border">
                {items.map(disease => {
                  const isSelected = selectedIds.includes(disease.id)
                  return (
                    <button
                      key={disease.id}
                      type="button"
                      onClick={() => toggleDisease(disease.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-white/5' : 'hover:bg-background-tertiary'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-white border-white' : 'border-border'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-black" />}
                      </div>
                      <div>
                        <div className="text-sm text-text-primary">{disease.name}</div>
                        {disease.description && (
                          <div className="text-xs text-text-tertiary mt-0.5">
                            {disease.description}
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {Object.keys(filteredGroups).length === 0 && (
        <p className="text-center text-text-tertiary py-4">
          No conditions found matching "{searchTerm}"
        </p>
      )}
    </div>
  )
}
