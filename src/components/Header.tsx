"use client";

import { signIn, signOut } from "next-auth/react";
import { Session } from "next-auth";
import styles from "./Header.module.css";

interface Props {
    session: Session | null;
}

export function Header({ session }: Props) {
    return (
        <header className={styles.header}>
            <div className={styles.left}>
                <div className={styles.logo}>
                    <span className={styles.logoIcon}>✓</span>
                    <span className={styles.logoText}>GWS Todo</span>
                </div>
            </div>
            <div className={styles.right}>
                {session ? (
                    <div className={styles.userArea}>
                        {session.user?.image && (
                            <img
                                src={session.user.image}
                                alt={session.user.name ?? ""}
                                className={styles.avatar}
                            />
                        )}
                        <span className={styles.userName}>{session.user?.name}</span>
                        <button className={styles.signOutBtn} onClick={() => signOut()}>
                            ログアウト
                        </button>
                    </div>
                ) : (
                    <button
                        className={styles.signInBtn}
                        onClick={() => signIn("google")}
                    >
                        <span>Googleでログイン</span>
                    </button>
                )}
            </div>
        </header>
    );
}
