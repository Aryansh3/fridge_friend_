
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Barcode,
  PlusCircle,
  GripVertical,
  TriangleAlert,
  ShoppingCart,
} from 'lucide-react';
import { categoryIcons } from '@/lib/data';
import type { InventoryItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { auth, db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { differenceInDays, parseISO, format } from 'date-fns';

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedItem, setScannedItem] = useState<{name: string, category: string} | null>(null);
  const { toast } = useToast();

  const getStatus = (expiryDate: string, quantity: number): 'Expiring Soon' | 'Expired' | 'Low' | 'Okay' => {
      const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
      if (daysUntilExpiry < 0) {
        return 'Expired';
      }
      if (daysUntilExpiry <= 7) {
        return 'Expiring Soon';
      }
      if (quantity <= 2) {
          return 'Low';
      }
      return 'Okay';
  };

  const getExpiryDays = (expiryDate: string) => {
    const days = differenceInDays(parseISO(expiryDate), new Date());
    if (days < 0) return 'Expired';
    if (days === 0) return 'today';
    if (days === 1) return '1 day';
    return `${days} days`;
  }

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setIsLoading(true);
        const q = query(
          collection(db, 'inventory'),
          where('userId', '==', user.uid)
        );
        const unsubSnapshot = onSnapshot(
          q,
          (snapshot) => {
            const items = snapshot.docs.map(
              (doc) =>
                ({
                  id: doc.id,
                  ...doc.data(),
                  icon:
                    categoryIcons[doc.data().category] || categoryIcons.Default,
                  status: getStatus(doc.data().expiry, doc.data().quantity),
                } as InventoryItem)
            );
            setInventory(items);
            setIsLoading(false);
          },
          (error) => {
            console.error('Error fetching inventory:', error);
            toast({
              title: 'Error',
              description: 'Could not fetch inventory.',
              variant: 'destructive',
            });
            setIsLoading(false);
          }
        );
        return () => unsubSnapshot();
      } else {
        setInventory([]);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [toast]);
  
  useEffect(() => {
    if (scannedItem) {
      setIsAddFormOpen(true);
    }
  }, [scannedItem]);

  const handleScanSuccess = (item: {name: string, category: string}) => {
    setScannedItem(item);
    setIsScannerOpen(false);
    setIsAddFormOpen(true);
  };
  
  const handleAddToShoppingList = async (item: InventoryItem) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
        await addDoc(collection(db, 'shoppingList'), {
            userId: user.uid,
            name: item.name,
            quantity: 1,
            purchased: false,
            notes: `From inventory (was ${item.status})`
        });
        toast({
            title: 'Added to Shopping List',
            description: `${item.name} has been added to your shopping list.`
        })
    } catch(error) {
        console.error("Error adding to shopping list:", error);
        toast({
            title: 'Error',
            description: 'Could not add item to shopping list.',
            variant: 'destructive'
        })
    }
  }

  const categories = Array.from(
    new Set(inventory.map((item) => item.category))
  );

  const AddItemForm = () => {
    const [itemName, setItemName] = useState(scannedItem?.name || '');
    const [expiryDate, setExpiryDate] = useState('');
    const [category, setCategory] = useState(scannedItem?.category || '');
    const [quantity, setQuantity] = useState<number | string>(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    useEffect(() => {
        if(scannedItem) {
            setItemName(scannedItem.name);
            setCategory(scannedItem.category);
        }
    }, [scannedItem]);

    const handleSubmit = async () => {
      const user = auth.currentUser;
      if (!user) {
        toast({
          title: 'Not authenticated',
          description: 'You must be logged in to add items.',
          variant: 'destructive',
        });
        return;
      }
      if (!itemName || !expiryDate || !category) {
        toast({
          title: 'Missing Fields',
          description: 'Please fill out all fields.',
          variant: 'destructive',
        });
        return;
      }

      setIsSubmitting(true);
      try {
        await addDoc(collection(db, 'inventory'), {
          userId: user.uid,
          name: itemName,
          expiry: expiryDate,
          category: category,
          quantity: Number(quantity),
        });
        toast({
          title: 'Success',
          description: 'Item added to your inventory.',
        });
        setIsAddFormOpen(false);
        setScannedItem(null);
      } catch (error) {
        console.error('Error adding document: ', error);
        toast({
          title: 'Error',
          description: 'Could not add item. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
    };
    
    const closeDialog = () => {
        setIsAddFormOpen(false);
        setScannedItem(null);
    }

    return (
     <Dialog open={isAddFormOpen} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
            <DialogDescription>
              Manually enter item details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Item Name</Label>
              <Input
                id="item-name"
                placeholder="e.g. Organic Eggs"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="item-category">Category</Label>
              <Input
                id="item-category"
                placeholder="e.g. Dairy"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-quantity">Quantity</Label>
              <Input
                id="item-quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-expiry">Expiry Date</Label>
              <Input
                id="item-expiry"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Item'}
            </Button>
          </DialogFooter>
        </DialogContent>
     </Dialog>
    );
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl">Inventory</h1>
        <div className="flex gap-2">
          <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
             <DialogTrigger asChild>
                <Button variant="outline">
                  <Barcode className="mr-2 h-4 w-4" /> Scan Barcode
                </Button>
              </DialogTrigger>
              <DialogContent>
                <BarcodeScanner onScanSuccess={handleScanSuccess} />
              </DialogContent>
          </Dialog>
           <Button onClick={() => setIsAddFormOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
      </div>
      
      {isAddFormOpen && <AddItemForm />}

      <Card>
        <CardHeader>
          <CardTitle>My Food Items</CardTitle>
          <CardDescription>
            A complete list of items in your refrigerator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/4" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-8 w-1/3 mt-4" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : inventory.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your inventory is empty.</p>
              <p className="text-sm">Click "Add Item" to get started.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {categories.map((category) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold mb-4">{category}</h3>
                  <ul className="space-y-4">
                    {inventory
                      .filter((item) => item.category === category)
                      .map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50"
                        >
                          <GripVertical className="h-5 w-5 text-muted-foreground" />
                          <item.icon className="h-6 w-6 text-primary" />
                          <div className="flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {item.quantity}{' '}
                              {item.quantity > 1 ? 'units' : 'unit'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                             {(item.status === 'Expiring Soon' || item.status === 'Low') && (
                                 <Button variant="outline" size="sm" onClick={() => handleAddToShoppingList(item)}>
                                     <ShoppingCart className="mr-2 h-4 w-4" />
                                     Add to List
                                 </Button>
                             )}
                            {item.status === 'Expiring Soon' && (
                              <Badge
                                variant="destructive"
                                className="items-center gap-1"
                              >
                                <TriangleAlert className="h-3 w-3" />
                                Expires in {getExpiryDays(item.expiry)}
                              </Badge>
                            )}
                            {item.status === 'Expired' && (
                              <Badge
                                variant="destructive"
                                className="bg-zinc-500"
                              >
                                Expired
                              </Badge>
                            )}
                            {item.status === 'Low' && (
                              <Badge variant="secondary">Low Stock</Badge>
                            )}
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
