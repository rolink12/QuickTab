import React, { useRef, useState } from 'react';
import type { FaviconSize, Theme, BackgroundSetting, LayoutView, BackupData } from '../types';
import { DownloadIcon, UploadIcon, AlertTriangleIcon, SunIcon, MoonIcon, LayoutGridIcon, LayoutListIcon } from './Icons';

interface SettingsPageProps {
  faviconSize: FaviconSize;
  theme: Theme;
  accentColor: string;
  backgroundSetting: BackgroundSetting;
  layoutView: LayoutView;
  setFaviconSize: (size: FaviconSize) => void;
  setTheme: (theme: Theme) => void;
  setAccentColor: (color: string) => void;
  setBackgroundSetting: (setting: BackgroundSetting) => void;
  setLayoutView: (view: LayoutView) => void;
  onExportData: () => void;
  onImportData: (data: BackupData) => void;
  onResetSettings: () => void;
}

const colors = [
    '#2563EB', '#DB2777', '#DC2626', '#F97316', '#F59E0B', '#84CC16', 
    '#16A34A', '#0D9488', '#0891B2', '#6366F1', '#8B5CF6',
];

const gradients = [
    'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)', 'linear-gradient(to right, #fa709a 0%, #fee140 100%)',
    'linear-gradient(to top, #30cfd0 0%, #330867 100%)', 'linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)',
    'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)', 'linear-gradient(120deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(to right, #43e97b 0%, #38f9d7 100%)', 'linear-gradient(to right, #fa71cd 0%, #c471f5 100%)',
];

const SettingGroup: React.FC<{ title: string; description?: string; children: React.ReactNode }> = ({ title, description, children }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4 items-start">
        <div className="md:col-span-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h3>
            {description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>}
        </div>
        <div className="md:col-span-2">
            {children}
        </div>
    </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 border-b border-gray-300 dark:border-gray-700 pb-3">{title}</h2>
        <div className="space-y-8">{children}</div>
    </section>
);


export const SettingsPage: React.FC<SettingsPageProps> = ({
  faviconSize, theme, accentColor, backgroundSetting, layoutView,
  setFaviconSize, setTheme, setAccentColor, setBackgroundSetting, setLayoutView,
  onExportData, onImportData, onResetSettings
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgImageInputRef = useRef<HTMLInputElement>(null);
  const [bgImageError, setBgImageError] = useState<string | null>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const result = event.target?.result;
          if (typeof result === 'string') {
            const data = JSON.parse(result) as BackupData;
            onImportData(data);
          }
        } catch (error) {
          console.error("Error parsing imported file:", error);
          alert("Could not parse file. Please make sure it's a valid QuickDash backup file.");
        }
      };
      reader.readAsText(file);
    }
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setBgImageError("Image is too large. Please select an image smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setBackgroundSetting({ type: 'image', value: result });
        setBgImageError(null);
      };
      reader.onerror = () => {
        setBgImageError("Could not read the image file.");
      }
      reader.readAsDataURL(file);
    }
  };

  const currentBgType = backgroundSetting.type;

  return (
    <div className={`p-4 md:p-8 flex-1 overflow-y-auto`}>
      <div className="max-w-5xl mx-auto space-y-12">
        
        <Section title="Appearance">
            <SettingGroup title="Theme" description="Choose a light or dark theme for the interface.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={() => setTheme('light')} className={`relative rounded-lg border-2 p-4 transition-all bg-white ${theme === 'light' ? 'border-[var(--accent-color)] ring-2 ring-[var(--accent-color)] ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : 'border-gray-300 hover:border-gray-400'}`}>
                    <div className="flex items-center space-x-2">
                        <SunIcon className="w-6 h-6 text-gray-700" />
                        <span className="font-semibold text-gray-700">Light</span>
                    </div>
                </button>
                <button onClick={() => setTheme('dark')} className={`relative rounded-lg border-2 p-4 transition-all bg-gray-800 ${theme === 'dark' ? 'border-[var(--accent-color)] ring-2 ring-[var(--accent-color)] ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : 'border-gray-600 hover:border-gray-500'}`}>
                     <div className="flex items-center space-x-2">
                        <MoonIcon className="w-6 h-6 text-gray-200" />
                        <span className="font-semibold text-gray-200">Dark</span>
                    </div>
                </button>
              </div>
            </SettingGroup>
            
            <SettingGroup title="Accent Color" description="Select a personal accent color for UI elements.">
                <div className="flex flex-wrap gap-3">
                    {colors.map(color => (
                    <button key={color} onClick={() => setAccentColor(color)} className="w-8 h-8 rounded-full transition-transform transform hover:scale-110" style={{ backgroundColor: color }}>
                        {accentColor === color && <span className="block w-full h-full rounded-full ring-2 ring-offset-2 ring-white dark:ring-offset-gray-800 ring-current" />}
                    </button>
                    ))}
                </div>
            </SettingGroup>

            <SettingGroup title="Background" description="Customize the homepage background.">
                <div className="space-y-4">
                    <div className={`inline-flex rounded-md shadow-sm w-full`}>
                        <button onClick={() => setBackgroundSetting({ type: 'none' })} className={`px-4 py-2 text-sm font-medium w-1/4 rounded-l-lg border border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${currentBgType === 'none' ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>None</button>
                        <button onClick={() => setBackgroundSetting({ type: 'color', value: '#1F2937' })} className={`px-4 py-2 text-sm font-medium w-1/4 border-t border-b border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${currentBgType === 'color' ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Color</button>
                        <button onClick={() => setBackgroundSetting({ type: 'gradient', value: gradients[0] })} className={`px-4 py-2 text-sm font-medium w-1/4 border-t border-b border-l border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${currentBgType === 'gradient' ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Gradient</button>
                        <button onClick={() => bgImageInputRef.current?.click()} className={`px-4 py-2 text-sm font-medium w-1/4 rounded-r-lg border border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${currentBgType === 'image' ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Image</button>
                        <input type="file" ref={bgImageInputRef} hidden accept="image/*" onChange={handleBgImageUpload} />
                    </div>

                    {currentBgType === 'color' && <input type="color" value={backgroundSetting.type === 'color' ? backgroundSetting.value : '#000000'} onChange={(e) => setBackgroundSetting({ type: 'color', value: e.target.value })} className="w-full h-10 p-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md cursor-pointer" />}
                    {currentBgType === 'gradient' && (
                        <div className="grid grid-cols-4 gap-2">
                            {gradients.map(grad => (
                                <button key={grad} onClick={() => setBackgroundSetting({ type: 'gradient', value: grad })} className={`h-10 rounded-md transition-all ${backgroundSetting.type === 'gradient' && backgroundSetting.value === grad ? 'ring-2 ring-offset-2 ring-offset-transparent ring-[var(--accent-color)]' : ''}`} style={{ backgroundImage: grad }} />
                            ))}
                        </div>
                    )}
                    {currentBgType === 'image' && backgroundSetting.value && (
                        <div className="mt-4 p-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                            <img src={backgroundSetting.value} alt="Background preview" className="w-full h-24 object-cover rounded-md" />
                        </div>
                    )}
                    {bgImageError && <p className="text-sm text-red-500 mt-2">{bgImageError}</p>}
                </div>
            </SettingGroup>
        </Section>
        
        <Section title="Layout">
            <SettingGroup title="Link Style" description="Choose how your quick links are displayed on each tab.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button onClick={() => setLayoutView('grid')} className={`relative rounded-lg border-2 p-4 transition-all ${layoutView === 'grid' ? 'border-[var(--accent-color)] ring-2 ring-[var(--accent-color)] ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`}>
                        <div className="flex items-center space-x-2 mb-4">
                            <LayoutGridIcon className="w-6 h-6 text-gray-700 dark:text-gray-200" />
                            <span className="font-semibold text-gray-700 dark:text-gray-200">Grid</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[...Array(6)].map((_, i) => <div key={i} className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>)}
                        </div>
                    </button>
                    <button onClick={() => setLayoutView('list')} className={`relative rounded-lg border-2 p-4 transition-all ${layoutView === 'list' ? 'border-[var(--accent-color)] ring-2 ring-[var(--accent-color)] ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`}>
                        <div className="flex items-center space-x-2 mb-4">
                            <LayoutListIcon className="w-6 h-6 text-gray-700 dark:text-gray-200" />
                            <span className="font-semibold text-gray-700 dark:text-gray-200">List</span>
                        </div>
                         <div className="space-y-2">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>)}
                        </div>
                    </button>
                </div>
            </SettingGroup>
            
            <SettingGroup title="Favicon Size" description="Adjust the size of link favicons in Grid view.">
                <div className={`inline-flex rounded-md shadow-sm w-full transition-opacity ${layoutView !== 'grid' ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <button onClick={() => setFaviconSize(32)} disabled={layoutView !== 'grid'} className={`px-4 py-2 text-sm font-medium w-1/3 rounded-l-lg border border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${faviconSize === 32 ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Small</button>
                    <button onClick={() => setFaviconSize(64)} disabled={layoutView !== 'grid'} className={`px-4 py-2 text-sm font-medium w-1/3 border-t border-b border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${faviconSize === 64 ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Medium</button>
                    <button onClick={() => setFaviconSize(128)} disabled={layoutView !== 'grid'} className={`px-4 py-2 text-sm font-medium w-1/3 rounded-r-lg border border-gray-300 dark:border-gray-600 focus:z-10 focus:ring-2 focus:ring-[var(--accent-color)] ${faviconSize === 128 ? 'bg-[var(--accent-color)] text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>Large</button>
                </div>
            </SettingGroup>
        </Section>
        
        <Section title="Data Management">
            <SettingGroup title="Export Data" description="Save a backup of all your tabs, links, and settings to a JSON file.">
                <button onClick={onExportData} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors">
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Export Data
                </button>
            </SettingGroup>
            
            <SettingGroup title="Import Data" description="Import data from a backup file. This will overwrite your current settings.">
                <button onClick={() => fileInputRef.current?.click()} className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium transition-colors">
                    <UploadIcon className="w-5 h-5 mr-2" />
                    Import Data
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileImport} hidden accept=".json" />
            </SettingGroup>
            
            <SettingGroup title="Reset All Settings" description="Permanently delete all your data and restore the default settings. This action cannot be undone.">
                <button onClick={onResetSettings} className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium transition-colors">
                    <AlertTriangleIcon className="w-5 h-5 mr-2" />
                    Reset All Settings
                </button>
            </SettingGroup>
        </Section>
      </div>
    </div>
  );
};
