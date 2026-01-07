
'use client';
import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ShoppingCart,
  PlusCircle,
  Trash2,
  FileEdit,
  Eraser,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import {
  collection,
  onSnapshot,
  query,
  where,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import type { ShoppingListItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function ShoppingListPage() {
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingListItem | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setIsLoading(true);
        const q = query(
          collection(db, 'shoppingList'),
          where('userId', '==', user.uid)
        );
        const unsubSnapshot = onSnapshot(
          q,
          (snapshot) => {
            const items = snapshot.docs.map(
              (doc) => ({ id: doc.id, ...doc.data() } as ShoppingListItem)
            );
            setShoppingList(items);
            setIsLoading(false);
          },
          (error) => {
            console.error('Error fetching shopping list:', error);
            toast({
              title: 'Error',
              description: 'Could not fetch shopping list.',
              variant: 'destructive',
            });
            setIsLoading(false);
          }
        );
        return () => unsubSnapshot();
      } else {
        setShoppingList([]);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [toast]);

  const handleClearList = async () => {
    const user = auth.currentUser;
    if (!user || shoppingList.length === 0) return;

    const batch = writeBatch(db);
    shoppingList.forEach((item) => {
      const docRef = doc(db, 'shoppingList', item.id);
      batch.delete(docRef);
    });

    try {
      await batch.commit();
      toast({
        title: 'Shopping List Cleared',
        description: 'All items have been removed from your list.',
      });
    } catch (error) {
      console.error('Error clearing shopping list:', error);
      toast({
        title: 'Error',
        description: 'Could not clear the shopping list.',
        variant: 'destructive',
      });
    }
  };

  const handleItemToggle = async (item: ShoppingListItem) => {
    const docRef = doc(db, 'shoppingList', item.id);
    await updateDoc(docRef, { purchased: !item.purchased });
  };
  
  const openEditDialog = (item: ShoppingListItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingItem(null);
    setIsDialogOpen(true);
  }

  const ItemForm = ({
    item,
    onClose,
  }: {
    item: ShoppingListItem | null;
    onClose: () => void;
  }) => {
    const [name, setName] = useState(item?.name || '');
    const [quantity, setQuantity] = useState(item?.quantity || 1);
    const [notes, setNotes] = useState(item?.notes || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
      const user = auth.currentUser;
      if (!user) return;
      setIsSubmitting(true);

      const data = {
        userId: user.uid,
        name,
        quantity,
        notes,
        purchased: item?.purchased || false,
      };

      try {
        if (item) {
          await updateDoc(doc(db, 'shoppingList', item.id), data);
          toast({ title: 'Item Updated' });
        } else {
          await addDoc(collection(db, 'shoppingList'), data);
          toast({ title: 'Item Added' });
        }
        onClose();
      } catch (error) {
        console.error('Error saving item:', error);
        toast({
          title: 'Error',
          description: 'Could not save item.',
          variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
    };
    
    const handleDelete = async () => {
      if (!item) return;
      setIsSubmitting(true);
      try {
        await deleteDoc(doc(db, 'shoppingList', item.id));
        toast({ title: 'Item Deleted' });
        onClose();
      } catch(e) {
         toast({ title: 'Error deleting item', variant: 'destructive'});
      } finally {
         setIsSubmitting(false);
      }
    }

    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {item ? 'Edit Item' : 'Add New Item'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Item Name</Label>
              <Input
                id="item-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-quantity">Quantity</Label>
              <Input
                id="item-quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-notes">Notes</Label>
              <Input
                id="item-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="justify-between">
            {item && <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}><Trash2/></Button>}
            <div>
                 <Button onClick={onClose} variant="ghost">Cancel</Button>
                 <Button onClick={handleSubmit} disabled={isSubmitting}>
                   {isSubmitting ? 'Saving...' : 'Save'}
                 </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ShoppingCart className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold md:text-2xl">Shopping List</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleClearList}>
            <Eraser className="mr-2 h-4 w-4" /> Clear All
          </Button>
          <Button onClick={openAddDialog}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Item
          </Button>
        </div>
      </div>
      {isDialogOpen && (
        <ItemForm
          item={editingItem}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : shoppingList.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your shopping list is empty.</p>
              <p className="text-sm">
                Add items manually or from your inventory.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {shoppingList.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Checkbox
                    id={`item-${item.id}`}
                    checked={item.purchased}
                    onCheckedChange={() => handleItemToggle(item)}
                  />
                  <div className="flex-1">
                    <label
                      htmlFor={`item-${item.id}`}
                      className={`font-medium ${
                        item.purchased ? 'line-through text-muted-foreground' : ''
                      }`}
                    >
                      {item.name} (x{item.quantity})
                    </label>
                    {item.notes && (
                      <p className="text-xs text-muted-foreground">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(item)}
                  >
                    <FileEdit className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
