import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Sliders, Cpu, HardDrive, Globe, Database, Key, Shield, Zap, CheckCircle, XCircle, Loader2, RefreshCw, Eye, EyeOff, Save } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

// Web Crypto API helpers for AES-256-GCM
const generateMasterKey = async () => {
  return await window.crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
};

const exportKey = async (key: CryptoKey) => {
  const exported = await window.crypto.subtle.exportKey('raw', key);
  return btoa(String.fromCharCode(...new Uint8Array(exported)));
};

const importKey = async (base64Key: string) => {
  const binaryString = atob(base64Key);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return await window.crypto.subtle.importKey(
    'raw',
    bytes,
    { name: 'AES-GCM' },
    true,
    ['encrypt', 'decrypt']
  );
};

const encryptData = async (text: string, key: CryptoKey) => {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encodedText = new TextEncoder().encode(text);
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encodedText
  );
  
  const encryptedBytes = new Uint8Array(encryptedContent);
  const combined = new Uint8Array(iv.length + encryptedBytes.length);
  combined.set(iv, 0);
  combined.set(encryptedBytes, iv.length);
  
  return btoa(String.fromCharCode(...combined));
};

const decryptData = async (encryptedBase64: string, key: CryptoKey) => {
  try {
    const binaryString = atob(encryptedBase64);
    const combined = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      combined[i] = binaryString.charCodeAt(i);
    }
    
    const iv = combined.slice(0, 12);
    const encryptedBytes = combined.slice(12);
    
    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encryptedBytes
    );
    
    return new TextDecoder().decode(decryptedContent);
  } catch (e) {
    console.error("Decryption failed", e);
    return "";
  }
};

export const SettingsPanel: React.FC = () => {
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  
  const [config, setConfig] = useState({
    geminiKey: '',
    ollamaEndpoint: 'http://localhost:11434',
    defaultModel: 'gemini-3.1-pro-preview',
    tavilyKey: '',
    telegramToken: '',
    webhookUrl: 'https://api.n14claw.io/hooks',
    sqlitePath: './data/db.sqlite',
    vectorCache: '2048',
    contextWindow: '128000'
  });

  const [validationStatus, setValidationStatus] = useState<Record<string, 'idle' | 'validating' | 'success' | 'error'>>({});

  // Initialize Master Key and load config
  useEffect(() => {
    const initKey = async () => {
      let storedKey = localStorage.getItem('n14claw_master_key');
      let key: CryptoKey;
      if (storedKey) {
        key = await importKey(storedKey);
      } else {
        key = await generateMasterKey();
        localStorage.setItem('n14claw_master_key', await exportKey(key));
      }
      setMasterKey(key);
      
      // Load and decrypt config
      const storedConfig = localStorage.getItem('n14claw_config');
      if (storedConfig) {
        try {
          const parsed = JSON.parse(storedConfig);
          const decryptedConfig = { ...parsed };
          
          // Decrypt sensitive fields
          if (parsed.geminiKey) decryptedConfig.geminiKey = await decryptData(parsed.geminiKey, key);
          if (parsed.tavilyKey) decryptedConfig.tavilyKey = await decryptData(parsed.tavilyKey, key);
          if (parsed.telegramToken) decryptedConfig.telegramToken = await decryptData(parsed.telegramToken, key);
          
          setConfig(decryptedConfig);
        } catch (e) {
          console.error("Failed to load config", e);
        }
      }
    };
    initKey();
  }, []);

  const saveConfig = async () => {
    if (!masterKey) return;
    
    const configToSave = { ...config };
    
    // Encrypt sensitive fields
    if (config.geminiKey) configToSave.geminiKey = await encryptData(config.geminiKey, masterKey);
    if (config.tavilyKey) configToSave.tavilyKey = await encryptData(config.tavilyKey, masterKey);
    if (config.telegramToken) configToSave.telegramToken = await encryptData(config.telegramToken, masterKey);
    
    localStorage.setItem('n14claw_config', JSON.stringify(configToSave));
  };

  const handleRotateKeys = async () => {
    if (!masterKey) return;
    setIsRotating(true);
    try {
      // 1. Generate new key
      const newKey = await generateMasterKey();
      
      // 2. Encrypt current config with new key
      const configToSave = { ...config };
      if (config.geminiKey) configToSave.geminiKey = await encryptData(config.geminiKey, newKey);
      if (config.tavilyKey) configToSave.tavilyKey = await encryptData(config.tavilyKey, newKey);
      if (config.telegramToken) configToSave.telegramToken = await encryptData(config.telegramToken, newKey);
      
      // 3. Save new key and config
      localStorage.setItem('n14claw_master_key', await exportKey(newKey));
      localStorage.setItem('n14claw_config', JSON.stringify(configToSave));
      
      setMasterKey(newKey);
      alert("Chaves mestras rotacionadas com sucesso!");
    } catch (e) {
      console.error("Error rotating keys", e);
      alert("Erro ao rotacionar chaves.");
    } finally {
      setIsRotating(false);
    }
  };

  const validateField = async (field: string) => {
    setValidationStatus(prev => ({ ...prev, [field]: 'validating' }));
    let isValid = false;
    
    try {
      switch (field) {
        case 'geminiKey':
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${config.geminiKey}`);
          isValid = response.ok;
          break;
        case 'ollamaEndpoint':
          try {
            const ollamaRes = await fetch(`${config.ollamaEndpoint}/api/tags`);
            isValid = ollamaRes.ok;
          } catch (e) {
            isValid = false; // Network error or CORS
          }
          break;
        case 'defaultModel':
          isValid = config.defaultModel.length > 0;
          break;
        case 'tavilyKey':
          const tavilyRes = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: config.tavilyKey, query: 'test' })
          });
          isValid = tavilyRes.ok || tavilyRes.status === 400; // 400 might mean bad query but key is valid, 401 is invalid key
          if (tavilyRes.status === 401) isValid = false;
          break;
        case 'telegramToken':
          const tgRes = await fetch(`https://api.telegram.org/bot${config.telegramToken}/getMe`);
          isValid = tgRes.ok;
          break;
        case 'webhookUrl':
          try {
            new URL(config.webhookUrl);
            isValid = true;
          } catch {
            isValid = false;
          }
          break;
        case 'sqlitePath':
          isValid = config.sqlitePath.endsWith('.sqlite') || config.sqlitePath.endsWith('.db');
          break;
        case 'vectorCache':
          const cacheSize = parseInt(config.vectorCache);
          isValid = !isNaN(cacheSize) && cacheSize > 0;
          if (isValid) {
            // Simulate memory allocation check
            try {
              const testBuffer = new ArrayBuffer(Math.min(cacheSize * 1024 * 1024, 100 * 1024 * 1024)); // Test up to 100MB to avoid crashing
              isValid = testBuffer.byteLength > 0;
            } catch {
              isValid = false;
            }
          }
          break;
        case 'contextWindow':
          const ctxSize = parseInt(config.contextWindow);
          isValid = !isNaN(ctxSize) && ctxSize > 0;
          break;
      }
    } catch (e) {
      isValid = false;
    }
    
    setValidationStatus(prev => ({ ...prev, [field]: isValid ? 'success' : 'error' }));
    if (isValid) saveConfig();
  };

  const toggleSecret = (field: string) => {
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const renderField = (
    label: string, 
    fieldKey: keyof typeof config, 
    isSecret: boolean = false, 
    placeholder: string = ''
  ) => {
    const status = validationStatus[fieldKey];
    
    return (
      <div className="space-y-1.5">
        <label className="text-[9px] font-black text-white/20 uppercase tracking-widest ml-1">{label}</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type={isSecret && !showSecrets[fieldKey] ? 'password' : 'text'}
              value={config[fieldKey]}
              onChange={(e) => setConfig({ ...config, [fieldKey]: e.target.value })}
              placeholder={placeholder}
              className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50 transition-all pr-10"
            />
            {isSecret && (
              <button 
                onClick={() => toggleSecret(fieldKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
              >
                {showSecrets[fieldKey] ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            )}
          </div>
          <button 
            onClick={() => validateField(fieldKey)}
            disabled={status === 'validating'}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 flex items-center justify-center transition-colors disabled:opacity-50"
            title="Validar e Salvar"
          >
            {status === 'validating' ? <Loader2 size={16} className="animate-spin text-white/40" /> :
             status === 'success' ? <CheckCircle size={16} className="text-emerald-400" /> :
             status === 'error' ? <XCircle size={16} className="text-red-400" /> :
             <Save size={16} className="text-white/40" />}
          </button>
        </div>
      </div>
    );
  };
  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <SectionHeader 
        title="Configuração do Sistema" 
        subtitle="Variáveis de Ambiente & Controle Global de Hardware" 
        icon={<Sliders size={24} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inferência & Modelos */}
        <div className="glass-panel p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <Cpu size={20} className="text-emerald-400" />
            </div>
            <h4 className="text-lg font-black text-white uppercase tracking-tighter">Inferência & Modelos</h4>
          </div>
          <div className="space-y-4">
            {renderField('Gemini Core API', 'geminiKey', true, 'AIzaSy...')}
            {renderField('Ollama Endpoint', 'ollamaEndpoint', false, 'http://localhost:11434')}
            {renderField('Default Model', 'defaultModel', false, 'gemini-3.1-pro-preview')}
            <button onClick={() => ['geminiKey', 'ollamaEndpoint', 'defaultModel'].forEach(validateField)} className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-white/60 transition-colors">Testar Todos</button>
          </div>
        </div>

        {/* Conexões Externas */}
        <div className="glass-panel p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <Globe size={20} className="text-blue-400" />
            </div>
            <h4 className="text-lg font-black text-white uppercase tracking-tighter">Conexões Externas</h4>
          </div>
          <div className="space-y-4">
            {renderField('Tavily Search API', 'tavilyKey', true, 'tvly-...')}
            {renderField('Telegram Bot Token', 'telegramToken', true, '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11')}
            {renderField('Webhook URL', 'webhookUrl', false, 'https://...')}
            <button onClick={() => ['tavilyKey', 'telegramToken', 'webhookUrl'].forEach(validateField)} className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-white/60 transition-colors">Testar Todos</button>
          </div>
        </div>

        {/* Alocação de Memória */}
        <div className="glass-panel p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <HardDrive size={20} className="text-purple-400" />
            </div>
            <h4 className="text-lg font-black text-white uppercase tracking-tighter">Alocação de Memória</h4>
          </div>
          <div className="space-y-4">
            {renderField('SQLite Path', 'sqlitePath', false, './data/db.sqlite')}
            {renderField('Vector Cache (MB)', 'vectorCache', false, '2048')}
            {renderField('Context Window (Tokens)', 'contextWindow', false, '128000')}
          </div>
        </div>
      </div>

      <div className="glass-panel border-dashed border-white/10 p-10 flex flex-col items-center justify-center text-center bg-white/[0.01]">
        <Shield size={48} className="text-emerald-400/50 mb-6" />
        <h4 className="text-xl font-bold text-white mb-2 tracking-tight">Cofre de Segurança</h4>
        <p className="text-sm text-white/40 max-w-lg leading-relaxed">
          Todas as chaves de API e segredos são criptografados via AES-256-GCM antes de serem persistidos no Kernel.
        </p>
        <button 
          onClick={handleRotateKeys}
          disabled={isRotating || !masterKey}
          className="mt-8 px-8 py-3 bg-white/5 hover:bg-white/10 border border-emerald-500/30 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-400 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isRotating ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Rotacionar Chaves Mestras
        </button>
      </div>
    </div>
  );
};
