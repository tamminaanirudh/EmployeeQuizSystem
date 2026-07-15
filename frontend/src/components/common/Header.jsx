function Header({title}) {
    return (
        <header className="bg-blue-900 text-white p-4">
            <h1 className="text-2xl font-bold">
                {title}
            </h1>
        </header>
    );
}

export default Header;