
import React from 'react';

interface NodeProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export const Node: React.FC<NodeProps> = ({ title, icon, children }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-4xl mx-auto backdrop-filter backdrop-blur-lg bg-opacity-70">
      <div className="flex items-center p-4 border-b border-gray-700">
        <div className="text-purple-400 mr-3">
          {icon}
        </div>
        <h2 className="text-lg font-bold text-gray-100">{title}</h2>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};
