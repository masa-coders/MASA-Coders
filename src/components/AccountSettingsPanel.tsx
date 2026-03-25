'use client';

import { FormEvent, useState } from 'react';

type Props = {
  fullName: string;
  email: string;
  emailVerified: boolean;
};

export default function AccountSettingsPanel({ fullName, email, emailVerified }: Props) {
  const [name, setName] = useState(fullName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');

  const onSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileMessage('');
    setIsSaving(true);

    try {
      const response = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const payload = await response.json();
      setProfileMessage(payload.message || (response.ok ? 'Profile updated.' : 'Update failed.'));

      if (response.ok) {
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch {
      setProfileMessage('Unable to update profile right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const onSendVerification = async () => {
    setVerificationMessage('');

    try {
      const response = await fetch('/api/account/send-verification', { method: 'POST' });
      const payload = await response.json();

      if (response.ok) {
        const devLink = payload.data?.verifyPath;
        setVerificationMessage(devLink ? `Verification link: ${devLink}` : payload.message || 'Verification link generated.');
      } else {
        setVerificationMessage(payload.message || 'Failed to generate verification link.');
      }
    } catch {
      setVerificationMessage('Failed to generate verification link.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-secondary bg-primary/50 p-4">
        <p className="text-sm text-gray-400">Email</p>
        <p className="font-medium text-cyan-200">{email}</p>
        <p className="mt-2 text-sm text-gray-300">
          Status: {emailVerified ? 'Verified' : 'Not verified'}
        </p>
        {!emailVerified && (
          <>
            <button
              type="button"
              onClick={onSendVerification}
              className="mt-3 rounded border border-cyan-500 px-3 py-1.5 text-sm text-cyan-200 hover:bg-cyan-500/10"
            >
              Send Verification Link
            </button>
            {verificationMessage && <p className="mt-2 text-xs text-gray-300 break-all">{verificationMessage}</p>}
          </>
        )}
      </div>

      <form onSubmit={onSave} className="space-y-4 rounded-lg border border-secondary bg-primary/50 p-4">
        <h2 className="text-lg font-semibold text-white">Profile Settings</h2>

        <div>
          <label className="mb-2 block text-sm text-gray-300">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={50}
            className="w-full rounded border border-secondary bg-secondary px-3 py-2 text-white"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="w-full rounded border border-secondary bg-secondary px-3 py-2 text-white"
            placeholder="Required only for password change"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={8}
            className="w-full rounded border border-secondary bg-secondary px-3 py-2 text-white"
            placeholder="Leave blank to keep current password"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>

        {profileMessage && <p className="text-sm text-gray-200">{profileMessage}</p>}
      </form>
    </div>
  );
}
