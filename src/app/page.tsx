import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";


export default function Home() {

    return (
        <main className="mx-auto max-w-7xl bg-white p-4 rounded-lg shadow-md mt-[30vh]">
            <h1 className="text-2xl font-bold">خوش آمدید</h1>
            <p className="text-gray-500">این صفحه اصلی است.</p>

            <Button>
                تست
            </Button>

            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline">نمایش</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>آیا مطمئن هستید؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            این عمل نمی تواند برگشت داده شود. این عمل به طور دائم حذف حساب کاربری و حذف داده های شما از سرورهای ما خواهد بود.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>انصراف</AlertDialogCancel>
                        <AlertDialogAction>ادامه</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </main>
    );
}
