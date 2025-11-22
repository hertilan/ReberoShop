import { Header } from "../components/Header"
import './NotFoundPage.css'

export function  NotFoundPage () {
    return (
        <>
            <title>404 Page Not Found</title>
            <link rel="icon" type="image/svg+xml" href="home-favicon.png" />

      
            <Header />


            <div className="not-found-message">
                404 - Page not found
            </div>
        </>
    )
}