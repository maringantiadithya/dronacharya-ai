
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileCheck, Users, GraduationCap, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SchoolAdminDashboard() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">School Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome, [Admin Name]. Manage your school's profile and compliance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileCheck className="text-primary"/> Self Assessment</CardTitle>
             <CardDescription>Complete your e-SQAAF and upload accreditation documents.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
                <Link href="/assessment">Start Assessment <ArrowRight className="ml-2"/></Link>
            </Button>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="text-primary"/> Manage Teachers</CardTitle>
            <CardDescription>View and manage teacher profiles and data.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button asChild variant="secondary">
                <Link href="/teachers">View Teachers</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
             <CardTitle className="flex items-center gap-2"><GraduationCap className="text-primary"/> Manage Students</CardTitle>
             <CardDescription>View and manage student data with privacy controls.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button asChild variant="secondary">
                <Link href="/students">View Students</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Compliance Status</CardTitle>
          <CardDescription>
            Track your progress towards NEP 2020 and other accreditation benchmarks.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-center h-48 bg-muted rounded-md">
              <p className="text-muted-foreground">Your school's compliance dashboard will be shown here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
