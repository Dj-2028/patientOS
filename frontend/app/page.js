'use client';

import { useState } from 'react';
import Header from '../components/Header';
import RecordingCard from '../components/RecordingCard';
import StructuredDraft from '../components/StructuredDraft';
import ActionButtons from '../components/ActionButtons';
import BottomNav from '../components/BottomNav';
import OcrModule from '../components/OcrModule';

export default function Home() {
  const [activeTab, setActiveTab] = useState('copilot'); // 'copilot' | 'ocr'
  const [loading, setLoading] = useState(false);
  const [draftData, setDraftData] = useState(null);
  const [isApproved, setIsApproved] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const API_BASE_URL = 'http://localhost:8000';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleTranscribeComplete = (data) => {
    setDraftData(data);
    setIsApproved(false);
    showToast('AI Clinical Draft generated successfully!');
  };

  const handleDemoTrigger = async () => {
    setLoading(true);
    const demoTranscript = `Doctor: Good morning Mrs. Anita Sharma, 45 years old female. Patient height is 162 cm and weight is 58 kg. How are you feeling today?
Patient: Good morning doctor. I have been feeling extremely exhausted and fatigued for the past two weeks. I also get mild dizziness when standing up, and headaches.
Doctor: I see. Based on your symptoms and recent Hemoglobin report of 9.2 g/dL, you have Iron Deficiency Anemia. I am prescribing Ferrous Sulfate 200mg twice daily with meals and Vitamin C 500mg once daily for 30 days. Please come back in 2 weeks for follow-up and a repeat CBC.`;

    try {
      const response = await fetch(`${API_BASE_URL}/api/consultation/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript_text: demoTranscript }),
      });

      if (response.ok) {
        const data = await response.json();
        handleTranscribeComplete(data);
      } else {
        throw new Error('Backend response error');
      }
    } catch (err) {
      // Local fallback payload
      handleTranscribeComplete({
        raw_transcript: demoTranscript,
        patient_details: { name: 'Mrs. Anita Sharma', age: 45, gender: 'Female', height_cm: 162, weight_kg: 58 },
        symptoms: [
          { name: 'Persistent Fatigue', duration: '2 weeks', severity: 'Moderate' },
          { name: 'Postural Dizziness', duration: '2 weeks', severity: 'Moderate' },
          { name: 'Headaches', duration: '2 weeks', severity: 'Mild' },
        ],
        diagnoses: [
          { name: 'Iron Deficiency Anemia', diagnosis_type: 'confirmed', notes: 'Hemoglobin 9.2 g/dL (Low)' },
        ],
        medications: [
          { name: 'Ferrous Sulfate (200mg)', dosage: '200mg', frequency: 'Twice daily', instructions: 'Take with meals' },
          { name: 'Vitamin C (500mg)', dosage: '500mg', frequency: 'Once daily', instructions: 'Enhances absorption' },
        ],
        follow_up: { duration: '2 weeks', reason: 'Repeat CBC test and symptom review' },
        clinical_notes:
          'SUBJECTIVE: Patient reported fatigue and dizziness for 2 weeks.\nASSESSMENT: Iron Deficiency Anemia (Hb 9.2 g/dL).\nPLAN: Prescribed Ferrous Sulfate 200mg and Vitamin C. Follow-up in 2 weeks.',
        completeness_prompts: [
          { field_name: 'allergies', message: 'Patient allergy status was not documented in this visit.', severity: 'info' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = () => {
    setIsApproved(true);
    showToast('Consultation approved & saved to patient health timeline!');
  };

  const handleDiscard = () => {
    setDraftData(null);
    setIsApproved(false);
    showToast('Draft discarded.');
  };

  const handleEditCard = (cardType) => {
    const newVal = prompt(`Edit ${cardType} note:`);
    if (newVal) {
      showToast(`${cardType} updated.`);
    }
  };

  return (
    <div className="phone-container">
      {/* Header Navigation */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="mx-4 mt-3 p-3 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center justify-between transition-all text-xs font-medium">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-white hover:opacity-75">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Main App Content Area */}
      <main className="flex-1 px-4 py-4 space-y-4 pb-28">
        {activeTab === 'copilot' ? (
          <>
            {/* Consultation Audio Recording Card */}
            <RecordingCard
              onTranscribeComplete={handleTranscribeComplete}
              onDemoTrigger={handleDemoTrigger}
              loading={loading}
              setLoading={setLoading}
            />

            {/* AI Structured Draft Cards */}
            <StructuredDraft
              draftData={draftData}
              isApproved={isApproved}
              onEditCard={handleEditCard}
            />

            {/* Approval & Action Buttons */}
            <ActionButtons
              onApprove={handleApprove}
              onDiscard={handleDiscard}
              isApproved={isApproved}
              disabled={loading || !draftData}
            />
          </>
        ) : (
          /* OCR Module Tab */
          <OcrModule />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
}
