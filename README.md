# Grocery Price Tracker

Grocery Price Tracker is a cross-platform mobile application designed to help consumers make informed grocery purchasing decisions by comparing prices, evaluating promotional offers, and tracking price changes over time.

## Features

### Grocery Items

- Record grocery prices, store names, package sizes, and observation dates.
- Select a previously used store from an alphabetical dropdown or add a new store. Store options are deduplicated regardless of capitalization.
- Automatically reset the observation date to today after a successful save while retaining the selected store.
- Calculate effective unit prices automatically.
- Support regular pricing, Buy One Get One Free (BOGO), and Buy One Get One 50% Off promotions.
- Save and delete grocery price records.

### Compare Prices

- Search for and explicitly select a saved grocery item using case-insensitive partial name matching.
- Compare the latest recorded prices across stores.
- Normalize compatible units of measure for accurate comparisons.
- Identify the lowest-priced store.
- Calculate potential percentage savings.
- Recognize tied lowest prices.

### Price History

- Review historical grocery price records.
- Search for and select a saved grocery item, then optionally filter records by store.
- Clear the item selection or search again to view a different item.
- Display the latest, lowest, and highest recorded unit prices.
- Track percentage price increases and decreases between observations at the same store.

## Technologies

- JavaScript
- React Native
- Expo SDK 58
- Expo Router
- React Context API
- AsyncStorage
- Expo Vector Icons
- Node.js Test Runner

## Installation

Clone the repository:

```bash
git clone https://github.com/kellystinson/GroceryPriceTracker.git
cd GroceryPriceTracker
npm install
```

Start the development server:

```bash
npx expo start
```

Open the application using Expo Go on a compatible mobile device or press `i` to launch the iOS simulator.

## Testing

Run the automated unit tests:

```bash
npm test
```

The application includes 37 automated unit tests covering pricing calculations, promotional pricing, measurement conversions, input validation, store comparisons, and historical price analysis, grocery item searching, and store selection.

Verify Expo environment compatibility:

```bash
npx expo-doctor
```

Validate standardized source file headers:

```bash
npm run validate:headers
```

Run header validation and all automated unit tests:

```bash
npm run validate
```

The header validation script verifies the application name, filename, description, and author in JavaScript source, test, and development script files.

### Validation Results

- 37 of 37 automated unit tests passed.
- 14 of 14 usability acceptance checks passed.
- Expo Doctor passed all 20 checks in the last diagnostic run.
- The application was tested in the iOS Simulator and Expo Go on a physical iPhone.

## Project Structure

```text
GroceryPriceTracker/
├── assets/
├── src/
│   ├── app/
│   ├── components/
│   ├── constants/
│   ├── context/
│   ├── storage/
│   └── utils/
├── app.json
├── package.json
└── README.md
```

## Data Storage

Grocery price records are stored locally on the device using AsyncStorage. The application does not require a backend server, external pricing API, or user account.

## Limitations

- Grocery prices are entered manually and may not reflect current store prices.
- Price comparisons require compatible units of measure.
- Data is stored locally and is not synchronized across devices.
- Historical price changes reflect recorded prices at the same store, including promotions, and are not a general measure of inflation.

## Known Dependency Issue and Deferred Maintenance

The npm security audit reports a moderate-severity vulnerability in `minimatch`, a transitive Expo dependency. The suggested remediation requires a breaking Expo SDK downgrade and has therefore not been applied. Dependency remediation will be revisited after migrating to a newer development environment.

Custom app icons and splash screen assets are configured. Standalone native-build verification of the splash screen and Android assets remains pending.

## Development Conventions

The project follows consistent JavaScript and React Native naming conventions:

- Route files use lowercase or kebab-case names.
- React components and context files use PascalCase.
- Utility, storage, and constants modules use camelCase.
- Unit test filenames match their associated modules and use the `.test.mjs` extension.
- Image assets use kebab-case filenames.

Reusable components and utility functions are separated from screen implementations to promote maintainability and reduce code duplication.

All application source files and automated test files include a standardized JSDoc-style header containing the application name, filename, description, and author. Creation dates, modification dates, and revision histories are maintained through Git version control.

## Author

Kelly Stinson

Valencia College  
Mobile Device Software Development  
Fall 2026

## License

See the LICENSE file for licensing information.
