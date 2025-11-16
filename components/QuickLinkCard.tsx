import React, { useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { XYCoord } from 'dnd-core';
import type { LinkItem, FaviconSize, LinkDragItem, LayoutView } from '../types';
import { ItemTypes } from '../types';
import { getFaviconUrl } from '../utils';
import { DotsVerticalIcon, PencilIcon, TrashIcon, DefaultFavicon, MoveIcon } from './Icons';

interface QuickLinkCardProps {
  link: LinkItem;
  index: number;
  faviconSize: FaviconSize;
  onEdit: () => void;
  onDelete: () => void;
  onMove: () => void;
  sourceTabId: string;
  moveLink: (dragIndex: number, hoverIndex: number) => void;
  layoutView: LayoutView;
  hasBackground: boolean;
}

const sizeClasses: Record<FaviconSize, { container: string, image: string, default: string }> = {
    32: { container: 'w-10 h-10', image: 'w-6 h-6', default: 'w-6 h-6' },
    64: { container: 'w-12 h-12', image: 'w-8 h-8', default: 'w-8 h-8' },
    128: { container: 'w-20 h-20', image: 'w-16 h-16', default: 'w-16 h-16' },
};

export const QuickLinkCard: React.FC<QuickLinkCardProps> = ({ link, index, faviconSize, onEdit, onDelete, onMove, sourceTabId, moveLink, layoutView, hasBackground }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const faviconUrl = getFaviconUrl(link.url, faviconSize);
  const [faviconError, setFaviconError] = useState(false);

  const [{ handlerId }, drop] = useDrop({
    accept: ItemTypes.CARD,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: LinkDragItem, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) {
        return;
      }
      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }
      moveLink(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.CARD,
    item: (): LinkDragItem => ({ id: link.id, index, sourceTabId }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(drop(ref));

  const isListView = layoutView === 'list';
  const { container, image, default: defaultIcon } = isListView ? sizeClasses[32] : sizeClasses[faviconSize];
  
  const cardClasses = isListView
    ? `relative group transition-all duration-200 rounded-lg flex items-center ${
        hasBackground 
        ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-800/80' 
        : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`
    : `relative group rounded-xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${
        hasBackground 
        ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-800/80' 
        : 'bg-white dark:bg-gray-800 hover:bg-gray-200/80 dark:hover:bg-gray-700/80'
      }`;

  const linkClasses = isListView 
    ? 'flex items-center p-2 w-full flex-1 truncate'
    : 'flex flex-col items-center justify-center p-4 min-h-[120px] w-full h-full';

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      style={{ opacity: isDragging ? 0.3 : 1 }}
      className={cardClasses}
    >
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClasses}
      >
        <div className={`flex-shrink-0 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-full ${isListView ? 'mr-3' : 'mb-3'} ${container}`}>
          {faviconUrl && !faviconError ? (
            <img 
              src={faviconUrl} 
              alt={`${link.title} favicon`} 
              className={`${image} rounded-full object-contain`}
              onError={() => setFaviconError(true)}
            />
          ) : (
            <DefaultFavicon className={`${defaultIcon} text-gray-400 dark:text-gray-400`} />
          )}
        </div>
        
        {isListView ? (
             <div className="flex-1 truncate">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate block">{link.title}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 truncate block">{link.url.replace(/^(https?:\/\/)?(www\.)?/, '')}</span>
            </div>
        ) : (
            <span className="text-sm font-medium text-center text-gray-700 dark:text-gray-200 break-words w-full px-1">{link.title}</span>
        )}
      </a>
      <div className={isListView ? 'p-2' : "absolute top-2 right-2"}>
        <button
          onClick={(e) => {e.preventDefault(); setMenuOpen(!menuOpen)}}
          onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
          className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-800 dark:hover:text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
        >
          <DotsVerticalIcon className="w-5 h-5" />
        </button>
        {menuOpen && (
          <div 
            className="absolute right-0 mt-2 w-36 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 py-1"
          >
            <button
              onClick={(e) => { e.preventDefault(); onEdit(); setMenuOpen(false); }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <PencilIcon className="w-4 h-4 mr-2" />
              Edit
            </button>
            <button
              onClick={(e) => { e.preventDefault(); onMove(); setMenuOpen(false); }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <MoveIcon className="w-4 h-4 mr-2" />
              Move to...
            </button>
            <button
              onClick={(e) => { e.preventDefault(); onDelete(); setMenuOpen(false); }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <TrashIcon className="w-4 h-4 mr-2" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
