import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

const useCanvasStore = create((set) => ({
    blocks: [],
    selectedBlockId: null,
    scale: 1,

    setBlocks: (blocks) => set({ blocks }),

    addBlock: (newBlock) => set((state) => ({
        blocks: [...state.blocks, { ...newBlock, id: uuidv4(), zIndex: (state.blocks.length || 0) + 1 }],
        selectedBlockId: null
    })),

    updateBlock: (id, updates) => set((state) => ({
        blocks: state.blocks.map((block) =>
            block.id === id ? { ...block, ...updates } : block
        )
    })),

    deleteBlock: (id) => set((state) => ({
        blocks: state.blocks.filter((block) => block.id !== id),
        selectedBlockId: null
    })),

    setSelectedBlockId: (id) => set({ selectedBlockId: id }),

    bringToFront: (id) => set((state) => {
        const lengths = state.blocks.map(b => b.zIndex || 0);
        const maxZ = lengths.length > 0 ? Math.max(...lengths) : 0;
        return {
            blocks: state.blocks.map(b =>
                b.id === id ? { ...b, zIndex: maxZ + 1 } : b
            )
        };
    }),
}));

export default useCanvasStore;
