import React from 'react';
import clsx from 'clsx';

const Card = ({ children, className, title, actions, hover = true, ...props }) => {
  return (
    <div
      className={clsx(
        'bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-all duration-300',
        hover && 'hover:shadow-xl hover:scale-[1.02] hover:-translate-y-1 cursor-pointer',
        className
      )}
      {...props}
    >
      {(title || actions) && (
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
          )}
          {actions && <div className="flex items-center space-x-2 rtl:space-x-reverse">{actions}</div>}
        </div>
      )}
      <div className="px-6 py-4">{children}</div>
    </div>
  );
};

export default Card;
