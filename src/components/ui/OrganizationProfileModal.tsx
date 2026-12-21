import React, { useEffect, useState } from 'react';
import {
  COMMON_ROLE_OPTIONS,
  Company,
  getOrganizationKind,
  ORGANIZATION_KIND_LABELS,
  OrganizationKind,
} from '../../types/auth';
import { FONT, NAVY, SANS } from '../../data/discData';
import { ImageUploadAdjuster } from './ImageUploadAdjuster';
import {
  BR_STATE_UFS,
  formatOrgDocument,
  formatPhoneBR,
  isValidEmail,
  isValidOrgDocument,
  isValidPhoneBR,
  isValidStateUF,
  isValidWebsiteOrSocial,
  normalizeStateUF,
  normalizeWebsiteOrSocial,
} from '../../utils/contactValidation';
import { AlertTriangle, Building2, Globe, Mail, MapPin, Phone, UserCheck, X } from 'lucide-react';

const BR_STATES = BR_STATE_UFS;

interface OrganizationProfileModalProps {
  open: boolean;
  editingCompany?: Company | null;
  defaultKind?: OrganizationKind;
  onClose: () => void;
  onSave: (company: Company) => void;
}

export const OrganizationProfileModal: React.FC<OrganizationProfileModalProps> = ({
  open,
  editingCompany,
  defaultKind = 'empresa',
  onClose,
  onSave,
}) => {
  const [kind, setKind] = useState<OrganizationKind>(defaultKind);
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [rolePreset, setRolePreset] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (editingCompany) {
      setKind(getOrganizationKind(editingCompany));
      setName(editingCompany.name || '');
      setCnpj(
        formatOrgDocument(
          editingCompany.cnpj || '',
          getOrganizationKind(editingCompany) === 'profissional'
        )
      );
      setAccessCode(editingCompany.accessCode || '');
      setSpecialty(editingCompany.specialty || '');
      setResponsibleName(editingCompany.responsibleName || '');
      const existingRole = editingCompany.responsibleRole || '';
      if (existingRole && !COMMON_ROLE_OPTIONS.includes(existingRole)) {
        setRolePreset('Outro');
        setCustomRole(existingRole);
      } else {
        setRolePreset(existingRole);
        setCustomRole('');
      }
      setLogoUrl(editingCompany.logoUrl || undefined);
      setEmail(editingCompany.email || '');
      setPhone(formatPhoneBR(editingCompany.phone || ''));
      setCity(editingCompany.city || '');
      setStateUf(normalizeStateUF(editingCompany.state || ''));
      setWebsite(editingCompany.website || '');
      setNotes(editingCompany.notes || '');
    } else {
      setKind(defaultKind);
      setName('');
      setCnpj('');
      setAccessCode('');
      setSpecialty('');
      setResponsibleName('');
      setRolePreset(defaultKind === 'profissional' ? 'Profissional Liberal / Autônomo' : '');
      setCustomRole('');
      setLogoUrl(undefined);
      setEmail('');
      setPhone('');
      setCity('');
      setStateUf('');
      setWebsite('');
      setNotes('');
    }
  }, [open, editingCompany, defaultKind]);

  if (!open) return null;

  const isProf = kind === 'profissional';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || name.trim().length < 2) {
      setFormError('Informe o nome completo da empresa ou profissional.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setFormError('Informe um e-mail válido no padrão nome@dominio.com.');
      return;
    }

    const cleanPhone = phone.trim();
    if (cleanPhone && !isValidPhoneBR(cleanPhone)) {
      setFormError('Informe um WhatsApp/telefone válido no padrão (00) 00000-0000 ou (00) 0000-0000.');
      return;
    }

    const cleanDoc = cnpj.trim();
    if (cleanDoc && !isValidOrgDocument(cleanDoc, isProf)) {
      setFormError(
        isProf
          ? 'Documento inválido. Informe um CPF, CNPJ ou registro de conselho válido (ex: CRP 06/123456).'
          : 'CNPJ/CPF inválido. Use o padrão 00.000.000/0001-00 ou 000.000.000-00.'
      );
      return;
    }

    const cleanUf = normalizeStateUF(stateUf);
    if (cleanUf && !isValidStateUF(cleanUf)) {
      setFormError('Selecione uma UF brasileira válida.');
      return;
    }

    const cleanWebsite = website.trim();
    if (cleanWebsite && !isValidWebsiteOrSocial(cleanWebsite)) {
      setFormError('Site/rede inválido. Informe um link válido (ex: https://site.com.br) ou @perfil.');
      return;
    }

    const finalRole =
      rolePreset === 'Outro' ? customRole.trim() : rolePreset.trim();
    const id = editingCompany?.id || `empresa_${Date.now()}`;
    const generatedCode = (
      accessCode.trim() ||
      editingCompany?.accessCode ||
      `${name.trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'COMET'}-2026`
    ).trim();

    onSave({
      id,
      name: name.trim(),
      cnpj: cleanDoc ? formatOrgDocument(cleanDoc, isProf) : undefined,
      accessCode: generatedCode,
      departmentList: editingCompany?.departmentList || ['Geral', 'Operações', 'Comercial'],
      createdAt: editingCompany?.createdAt || new Date().toISOString(),
      organizationType: kind,
      specialty: isProf ? specialty.trim() || undefined : undefined,
      responsibleName: responsibleName.trim() || undefined,
      responsibleRole: finalRole || undefined,
      logoUrl: logoUrl || undefined,
      email: cleanEmail || undefined,
      phone: cleanPhone ? formatPhoneBR(cleanPhone) : undefined,
      city: city.trim() || undefined,
      state: cleanUf || undefined,
      website: cleanWebsite ? normalizeWebsiteOrSocial(cleanWebsite) : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
              {editingCompany ? 'Editar Cadastro Completo' : 'Novo Cadastro Completo'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Identidade visual, responsável, cargo, contato e dados da organização ou profissional
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form id="org-profile-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {formError && (
            <div className="p-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          {/* Bloco 1: Imagem / Logo + Tipo */}
          <div className="space-y-4">
            <ImageUploadAdjuster
              value={logoUrl}
              onChange={setLogoUrl}
              label={isProf ? 'Foto Profissional ou Logo da Clínica' : 'Logo da Empresa / Instituição'}
              helperText="Upload do computador ou link direto (URL). Arraste e dê zoom para enquadrar perfeitamente."
              defaultShape={isProf ? 'circle' : 'square'}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tipo de Cadastro *
                </label>
                <select
                  value={kind}
                  onChange={(e) => {
                    const nextKind = e.target.value as OrganizationKind;
                    setKind(nextKind);
                    if (nextKind === 'profissional' && !rolePreset) {
                      setRolePreset('Profissional Liberal / Autônomo');
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  {(Object.keys(ORGANIZATION_KIND_LABELS) as OrganizationKind[]).map((k) => (
                    <option key={k} value={k}>
                      {ORGANIZATION_KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              {isProf ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Especialidade / Área de Atuação
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Ex: Psicólogo(a), Psicanalista, Coach..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Código de Acesso (Opcional)
                  </label>
                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="Ex: PEOPLE-2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Bloco 2: Identificação Principal */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#F26522]" />
              <span>{isProf ? 'Dados do Profissional / Clínica' : 'Dados da Empresa / Instituição'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isProf ? 'Nome Completo ou Clínica / Consultório *' : 'Nome da Empresa, Escola ou Recrutador *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isProf ? 'Ex: Dra. Ana Paula / Espaço Mente' : 'Ex: Escola People / Nexus Corp'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isProf ? 'CPF / CNPJ ou CRP/CRM' : 'CNPJ (Opcional)'}
                </label>
                <input
                  type="text"
                  value={cnpj}
                  onChange={(e) => setCnpj(formatOrgDocument(e.target.value, isProf))}
                  placeholder={isProf ? '000.000.000-00 ou CRP 06/123456' : '00.000.000/0001-00'}
                  maxLength={isProf ? 24 : 18}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {isProf && (
              <div className="max-w-xs">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Código de Acesso (Opcional)
                </label>
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="Ex: DRA-ANA-2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {/* Bloco 3: Responsável & Cargo */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
              <span>Responsável &amp; Cargo</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nome do Responsável
                </label>
                <input
                  type="text"
                  value={responsibleName}
                  onChange={(e) => setResponsibleName(e.target.value)}
                  placeholder="Ex: Mariana Oliveira"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cargo / Função
                </label>
                <select
                  value={rolePreset}
                  onChange={(e) => setRolePreset(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="">Selecione o cargo...</option>
                  {COMMON_ROLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {rolePreset === 'Outro' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Especifique o Cargo / Função
                </label>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="Ex: Diretor Pedagógico"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {/* Bloco 4: Contato, Localização & Redes */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-500" />
              <span>Contato &amp; Localização</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com.br"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  WhatsApp / Telefone
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cidade
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: São Paulo"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  UF
                </label>
                <select
                  value={stateUf}
                  onChange={(e) => setStateUf(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="">--</option>
                  {BR_STATES.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Site / Instagram / LinkedIn
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://... ou @perfil"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Observações Internas (Opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhes comerciais, segmento, horário de atendimento..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white resize-none"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="org-profile-form"
            style={{ background: NAVY }}
            className="px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95"
          >
            {editingCompany ? 'Salvar Alterações' : 'Salvar Cadastro'}
          </button>
        </div>
      </div>
    </div>
  );
};
