
import React from "react";

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fa">
            <head>
                <title>تست next</title>
                <meta name="viewport" content="initial-scale=1, width=device-width" />

                <link rel="stylesheet" href="https://assets.ic-dev.ir/fonts/shabnam/shabnam.css" />
                <link rel="stylesheet" href="/app-assets/css/general.css" />

            </head>
            <body dir="rtl">{children}</body>
        </html>
    );
}
