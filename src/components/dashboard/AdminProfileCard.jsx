import React from 'react';
import { User, Shield, Mail, CheckCircle, Globe, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const AdminProfileCard = ({ user, appPublicSettings }) => {
  const mockApp = {
    id: '69d3aa0ca28746eaf1a05f3d',
    public_settings: 'public_with_login'
  };
  const mockUser = {
    id: '69d3aa0ca28746eaf1a05f3e',
    email: 'arunrajshaivas@gmail.com',
    full_name: 'Arun Raj123',
    role: 'admin',
    is_verified: true,
    app_id: mockApp.id,
    collaborator_role: 'editor',
    _app_role: 'admin'
  };

  const displayUser = user || mockUser;
  const displayApp = appPublicSettings || mockApp;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-full"
    >
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 ring-2 ring-primary/20">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${displayUser.email}`} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {displayUser.full_name?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{displayUser.full_name || 'Admin User'}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-gradient-to-r from-primary to-accent text-primary-foreground border-primary/50">
                  <Shield className="w-3 h-3 mr-1" />
                  Admin
                </Badge>
                {displayUser.is_verified && (
                  <Badge variant="outline" className="border-success bg-success/10 text-success">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono text-sm bg-muted/50 px-2 py-1 rounded-sm">
                  {displayUser.email}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="w-4 h-4">ID</span>
                {displayUser.id}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                <span>App ID: {displayApp.id}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="w-4 h-4">Settings:</span>
                <Badge variant="outline">{displayApp.public_settings}</Badge>
              </div>
            </div>
          </div>

          {/* Admin Actions */}
          <div>
            <CardDescription className="text-base mb-4">Admin Actions</CardDescription>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/applications">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Users
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="justify-start">
                View App Logs
              </Button>
              <Button variant="outline" size="sm">
                Edit App Settings
              </Button>
              <Button variant="ghost" size="sm" className="justify-start">
                System Status
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AdminProfileCard;

