import React from 'react';

interface ConfirmationDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ message, onConfirm, onCancel }) => {
  const handleConfirm = () => {
    console.log('Confirm button clicked');
    onConfirm();
  };

  const handleCancel = () => {
    console.log('Cancel button clicked');
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-gray-900 p-8 rounded-2xl shadow-2xl border border-gray-600/50 max-w-md w-full mx-auto transform transition-all duration-300 scale-100">
        <div className="flex items-center justify-center mb-4">
          <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white mb-3 text-center">Delete Conversation</h3>
        <p className="text-gray-300 text-center mb-8 leading-relaxed">{message}</p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={handleCancel}
            className="px-8 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all duration-200 font-semibold shadow-lg border border-gray-600 hover:border-gray-500 flex-1"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-8 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-red-500/25 border border-red-500 hover:border-red-400 flex-1"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
